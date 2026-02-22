import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/models/Order';
import Payment from '@/models/Payment';
import { verifyKhaltiPayment } from '@/lib/payments/khalti';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pidx = searchParams.get('pidx');
  const orderId = searchParams.get('orderId');
  const status = searchParams.get('status');

  if (!pidx || !orderId) {
    return NextResponse.redirect(new URL('/orders?error=missing_data', req.url));
  }

  try {
    await connectDB();

    if (status === 'Completed') {
      const result = await verifyKhaltiPayment(pidx);

      if (result.verified) {
        await Payment.findOneAndUpdate(
          { orderId },
          { status: 'completed', gatewayResponse: result.data, transactionId: pidx }
        );
        await Order.findByIdAndUpdate(orderId, { status: 'processing' });

        return NextResponse.redirect(new URL(`/orders/${orderId}?payment=success`, req.url));
      }
    }

    await Payment.findOneAndUpdate({ orderId }, { status: 'failed' });
    return NextResponse.redirect(new URL(`/orders/${orderId}?payment=failed`, req.url));
  } catch (error) {
    console.error('Khalti callback error:', error);
    return NextResponse.redirect(new URL('/orders?error=verification_failed', req.url));
  }
}
