import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Payment from '@/models/Payment';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get('orderId');

  if (orderId) {
    try {
      await connectDB();
      await Payment.findOneAndUpdate({ orderId }, { status: 'failed' });
    } catch (error) {
      console.error('eSewa failure callback error:', error);
    }
  }

  return NextResponse.redirect(new URL(`/orders/${orderId}?payment=failed`, req.url));
}
