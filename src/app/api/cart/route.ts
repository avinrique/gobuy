import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Cart from '@/models/Cart';
import { auth } from '@/lib/auth';

export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ items: [] });
    }

    await connectDB();
    const cart = await Cart.findOne({ userId: session.user.id }).lean();
    return NextResponse.json({ items: cart?.items || [] });
  } catch (error) {
    console.error('Cart GET error:', error);
    return NextResponse.json({ items: [] });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { items } = await req.json();
    await connectDB();

    const cart = await Cart.findOneAndUpdate(
      { userId: session.user.id },
      { userId: session.user.id, items },
      { upsert: true, new: true }
    );

    return NextResponse.json({ items: cart.items });
  } catch (error) {
    console.error('Cart PUT error:', error);
    return NextResponse.json({ error: 'Failed to update cart' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    await Cart.findOneAndDelete({ userId: session.user.id });
    return NextResponse.json({ message: 'Cart cleared' });
  } catch (error) {
    console.error('Cart DELETE error:', error);
    return NextResponse.json({ error: 'Failed to clear cart' }, { status: 500 });
  }
}
