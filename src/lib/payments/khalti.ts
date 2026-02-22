const KHALTI_SECRET = process.env.KHALTI_SECRET_KEY!;
const KHALTI_PAYMENT_URL = process.env.KHALTI_PAYMENT_URL!;
const KHALTI_LOOKUP_URL = process.env.KHALTI_LOOKUP_URL!;

export async function initiateKhaltiPayment(params: {
  return_url: string;
  website_url: string;
  amount: number; // in paisa (NPR * 100)
  purchase_order_id: string;
  purchase_order_name: string;
  customer_info?: {
    name?: string;
    email?: string;
    phone?: string;
  };
}): Promise<{ success: boolean; payment_url?: string; pidx?: string; error?: string }> {
  try {
    const res = await fetch(KHALTI_PAYMENT_URL, {
      method: 'POST',
      headers: {
        Authorization: `Key ${KHALTI_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    const data = await res.json();

    if (res.ok && data.payment_url) {
      return { success: true, payment_url: data.payment_url, pidx: data.pidx };
    }

    return { success: false, error: data.detail || 'Khalti initiation failed' };
  } catch (error) {
    console.error('Khalti initiation error:', error);
    return { success: false, error: 'Failed to initiate Khalti payment' };
  }
}

export async function verifyKhaltiPayment(pidx: string): Promise<{
  verified: boolean;
  data?: Record<string, unknown>;
}> {
  try {
    const res = await fetch(KHALTI_LOOKUP_URL, {
      method: 'POST',
      headers: {
        Authorization: `Key ${KHALTI_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pidx }),
    });

    const data = await res.json();

    if (res.ok && data.status === 'Completed') {
      return { verified: true, data };
    }

    return { verified: false };
  } catch (error) {
    console.error('Khalti verification error:', error);
    return { verified: false };
  }
}
