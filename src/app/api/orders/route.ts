import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/models/Order';
import Payment from '@/models/Payment';
import Cart from '@/models/Cart';
import { auth } from '@/lib/auth';
import { generateOrderNumber } from '@/lib/formatters';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const filter = { userId: session.user.id };
    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Order.countDocuments(filter),
    ]);

    return NextResponse.json({
      orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Orders GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { items, paymentMethod, customerName, customerEmail, customerPhone, notes } = body;

    if (!items?.length || !paymentMethod || !customerName || !customerEmail || !customerPhone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await connectDB();

    const subtotal = items.reduce(
      (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
      0
    );

    const orderNumber = generateOrderNumber();
    const transactionId = `TXN-${orderNumber}-${crypto.randomBytes(4).toString('hex')}`;

    const order = await Order.create({
      orderNumber,
      userId: session.user.id,
      items,
      subtotal,
      total: subtotal,
      status: 'pending',
      paymentMethod,
      customerName,
      customerEmail,
      customerPhone,
      notes,
    });

    const payment = await Payment.create({
      orderId: order._id,
      userId: session.user.id,
      method: paymentMethod,
      status: 'pending',
      amount: subtotal,
      transactionId,
    });

    order.paymentId = payment._id;
    await order.save();

    // Clear cart
    await Cart.findOneAndDelete({ userId: session.user.id });

    return NextResponse.json({
      order: order.toObject(),
      payment: payment.toObject(),
      transactionId,
    }, { status: 201 });
  } catch (error) {
    console.error('Orders POST error:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
