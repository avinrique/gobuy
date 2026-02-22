import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/models/Order';
import Payment from '@/models/Payment';
import Stock from '@/models/Stock';
import { auth } from '@/lib/auth';
import { sendEmail, credentialDeliveryEmail, paymentReceivedEmail } from '@/lib/email';
import { decrypt } from '@/lib/encryption';
import { formatNPR } from '@/lib/formatters';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const order = await Order.findById(params.id).lean();
    const payment = await Payment.findOne({ orderId: params.id }).lean();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Get stock info for each item
    const stockInfo = [];
    for (const item of order.items) {
      const availableCount = await Stock.countDocuments({
        productId: item.productId,
        tierId: item.tierId,
        status: 'available',
      });
      stockInfo.push({
        productName: item.productName,
        tier: item.tier,
        needed: item.quantity,
        available: availableCount,
        assigned: item.stockIds?.length || 0,
      });
    }

    return NextResponse.json({ order, payment, stockInfo });
  } catch (error) {
    console.error('Admin order GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action } = await req.json();
    await connectDB();

    const order = await Order.findById(params.id);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (action === 'approve') {
      // Verify payment for bank transfers
      await Payment.findOneAndUpdate(
        { orderId: params.id },
        { status: 'verified', verifiedBy: session.user.id, verifiedAt: new Date() }
      );
      order.status = 'processing';
      await order.save();

      // Send payment received email
      await sendEmail({
        to: order.customerEmail,
        subject: `Payment Confirmed - ${order.orderNumber}`,
        html: paymentReceivedEmail(
          order.orderNumber,
          order.paymentMethod.replace('_', ' '),
          formatNPR(order.total)
        ),
      });

      return NextResponse.json({ message: 'Payment approved', order });
    }

    if (action === 'deliver') {
      // Atomically assign stock for each item
      for (let i = 0; i < order.items.length; i++) {
        const item = order.items[i];
        const stockIds: string[] = [];

        for (let q = 0; q < item.quantity; q++) {
          const stock = await Stock.findOneAndUpdate(
            {
              productId: item.productId,
              tierId: item.tierId,
              status: 'available',
            },
            {
              status: 'assigned',
              orderId: order._id,
              assignedAt: new Date(),
            },
            { new: true }
          );

          if (!stock) {
            return NextResponse.json(
              { error: `Insufficient stock for ${item.productName} (${item.tier})` },
              { status: 400 }
            );
          }
          stockIds.push(stock._id.toString());
        }

        order.items[i].stockIds = stockIds as unknown as typeof order.items[0]['stockIds'];
      }

      order.status = 'completed';
      await order.save();

      // Send credential delivery email
      const credentialsList: string[] = [];
      for (const item of order.items) {
        if (item.stockIds?.length) {
          const stocks = await Stock.find({ _id: { $in: item.stockIds } }).lean();
          for (const stock of stocks) {
            try {
              credentialsList.push(`${item.productName} (${item.tier}):\n${decrypt(stock.encryptedData, stock.iv)}`);
            } catch {
              credentialsList.push(`${item.productName} (${item.tier}): Contact support for credentials`);
            }
          }
        }
      }

      await sendEmail({
        to: order.customerEmail,
        subject: `Your Subscription is Ready - ${order.orderNumber}`,
        html: credentialDeliveryEmail(
          order.orderNumber,
          order.items.map((item: { productName: string }) => item.productName).join(', '),
          credentialsList.join('\n\n')
        ),
      });

      return NextResponse.json({ message: 'Order delivered', order });
    }

    if (action === 'cancel') {
      // Release any assigned stock
      for (const item of order.items) {
        if (item.stockIds?.length) {
          await Stock.updateMany(
            { _id: { $in: item.stockIds } },
            { status: 'available', orderId: null, assignedAt: null }
          );
        }
      }

      order.status = 'cancelled';
      await order.save();
      return NextResponse.json({ message: 'Order cancelled', order });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Admin order PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
