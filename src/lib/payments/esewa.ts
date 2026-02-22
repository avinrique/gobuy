import crypto from 'crypto';

const ESEWA_SECRET = process.env.ESEWA_SECRET_KEY!;
const ESEWA_MERCHANT_CODE = process.env.ESEWA_MERCHANT_CODE!;
const ESEWA_PAYMENT_URL = process.env.ESEWA_PAYMENT_URL!;
const ESEWA_STATUS_URL = process.env.ESEWA_STATUS_URL!;

export function generateSignature(message: string): string {
  const hmac = crypto.createHmac('sha256', ESEWA_SECRET);
  hmac.update(message);
  return hmac.digest('base64');
}

export function getEsewaPaymentData(params: {
  amount: number;
  taxAmount?: number;
  productServiceCharge?: number;
  productDeliveryCharge?: number;
  transactionUuid: string;
  successUrl: string;
  failureUrl: string;
}) {
  const totalAmount =
    params.amount +
    (params.taxAmount || 0) +
    (params.productServiceCharge || 0) +
    (params.productDeliveryCharge || 0);

  const signatureMessage = `total_amount=${totalAmount},transaction_uuid=${params.transactionUuid},product_code=${ESEWA_MERCHANT_CODE}`;
  const signature = generateSignature(signatureMessage);

  return {
    amount: String(params.amount),
    tax_amount: String(params.taxAmount || 0),
    product_service_charge: String(params.productServiceCharge || 0),
    product_delivery_charge: String(params.productDeliveryCharge || 0),
    total_amount: String(totalAmount),
    transaction_uuid: params.transactionUuid,
    product_code: ESEWA_MERCHANT_CODE,
    success_url: params.successUrl,
    failure_url: params.failureUrl,
    signed_field_names: 'total_amount,transaction_uuid,product_code',
    signature,
  };
}

export function getEsewaPaymentUrl(): string {
  return ESEWA_PAYMENT_URL;
}

export async function verifyEsewaPayment(encodedData: string): Promise<{
  verified: boolean;
  data?: Record<string, string>;
}> {
  try {
    const decoded = JSON.parse(Buffer.from(encodedData, 'base64').toString('utf-8'));
    const { signed_field_names, signature, ...rest } = decoded;

    // Verify signature
    const fields = signed_field_names.split(',');
    const message = fields.map((f: string) => `${f}=${rest[f]}`).join(',');
    const expectedSignature = generateSignature(message);

    if (signature !== expectedSignature) {
      return { verified: false };
    }

    // Check transaction status
    const statusUrl = `${ESEWA_STATUS_URL}?product_code=${ESEWA_MERCHANT_CODE}&total_amount=${rest.total_amount}&transaction_uuid=${rest.transaction_uuid}`;
    const statusRes = await fetch(statusUrl);
    const statusData = await statusRes.json();

    if (statusData.status === 'COMPLETE') {
      return { verified: true, data: { ...rest, ...statusData } };
    }

    return { verified: false };
  } catch (error) {
    console.error('eSewa verification error:', error);
    return { verified: false };
  }
}
