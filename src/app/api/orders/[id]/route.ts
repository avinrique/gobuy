import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/models/Order';
import Payment from '@/models/Payment';
import Stock from '@/models/Stock';
import { auth } from '@/lib/auth';
import { decrypt } from '@/lib/encryption';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const order = await Order.findById(params.id).lean();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Only allow owner or admin
    if (order.userId.toString() !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const payment = await Payment.findOne({ orderId: params.id }).lean();

    // Decrypt stock credentials for completed orders (only for order owner)
    const credentials: { productName: string; tier: string; data: string }[] = [];
    if (order.status === 'completed' && order.userId.toString() === session.user.id) {
      for (const item of order.items) {
        if (item.stockIds?.length) {
          const stocks = await Stock.find({ _id: { $in: item.stockIds } }).lean();
          for (const stock of stocks) {
            try {
              const decryptedData = decrypt(stock.encryptedData, stock.iv);
              credentials.push({
                productName: item.productName,
                tier: item.tier,
                data: decryptedData,
              });
            } catch {
              credentials.push({
                productName: item.productName,
                tier: item.tier,
                data: 'Error decrypting credentials. Please contact support.',
              });
            }
          }
        }
      }
    }

    return NextResponse.json({ order, payment, credentials });
  } catch (error) {
    console.error('Order GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}
