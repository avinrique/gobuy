import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getEsewaPaymentData, getEsewaPaymentUrl } from '@/lib/payments/esewa';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amount, transactionId, orderId } = await req.json();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

    const paymentData = getEsewaPaymentData({
      amount,
      transactionUuid: transactionId,
      successUrl: `${appUrl}/api/payments/esewa/success?orderId=${orderId}`,
      failureUrl: `${appUrl}/api/payments/esewa/failure?orderId=${orderId}`,
    });

    return NextResponse.json({
      paymentUrl: getEsewaPaymentUrl(),
      paymentData,
    });
  } catch (error) {
    console.error('eSewa initiate error:', error);
    return NextResponse.json({ error: 'Failed to initiate payment' }, { status: 500 });
  }
}
