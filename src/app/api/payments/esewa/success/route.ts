import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/models/Order';
import Payment from '@/models/Payment';
import { verifyEsewaPayment } from '@/lib/payments/esewa';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const data = searchParams.get('data');
  const orderId = searchParams.get('orderId');

  if (!data || !orderId) {
    return NextResponse.redirect(new URL('/orders?error=missing_data', req.url));
  }

  try {
    const result = await verifyEsewaPayment(data);

    await connectDB();

    if (result.verified) {
      await Payment.findOneAndUpdate(
        { orderId },
        { status: 'completed', gatewayResponse: result.data }
      );
      await Order.findByIdAndUpdate(orderId, { status: 'processing' });

      return NextResponse.redirect(new URL(`/orders/${orderId}?payment=success`, req.url));
    }

    await Payment.findOneAndUpdate({ orderId }, { status: 'failed' });
    return NextResponse.redirect(new URL(`/orders/${orderId}?payment=failed`, req.url));
  } catch (error) {
    console.error('eSewa success callback error:', error);
    return NextResponse.redirect(new URL('/orders?error=verification_failed', req.url));
  }
}
