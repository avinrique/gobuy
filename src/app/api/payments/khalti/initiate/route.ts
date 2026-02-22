import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { initiateKhaltiPayment } from '@/lib/payments/khalti';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amount, orderId, orderNumber, customerName, customerEmail, customerPhone } = await req.json();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

    const result = await initiateKhaltiPayment({
      return_url: `${appUrl}/api/payments/khalti/callback?orderId=${orderId}`,
      website_url: appUrl,
      amount: amount * 100, // Convert NPR to paisa
      purchase_order_id: orderId,
      purchase_order_name: `Order ${orderNumber}`,
      customer_info: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
      },
    });

    if (result.success) {
      return NextResponse.json({
        payment_url: result.payment_url,
        pidx: result.pidx,
      });
    }

    return NextResponse.json({ error: result.error }, { status: 400 });
  } catch (error) {
    console.error('Khalti initiate error:', error);
    return NextResponse.json({ error: 'Failed to initiate payment' }, { status: 500 });
  }
}
