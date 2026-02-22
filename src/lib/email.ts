import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM || 'SubStore Nepal <noreply@substorenepal.com>';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM,
      to,
      subject,
      html,
    });
    if (error) {
      console.error('Email send error:', error);
      return { success: false, error };
    }
    return { success: true, data };
  } catch (error) {
    console.error('Email service error:', error);
    return { success: false, error };
  }
}

export function orderConfirmationEmail(orderNumber: string, items: string, total: string) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #7c3aed;">SubStore Nepal</h2>
      <h3>Order Confirmed! 🎉</h3>
      <p>Your order <strong>${orderNumber}</strong> has been placed successfully.</p>
      <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
        ${items}
        <hr style="border: none; border-top: 1px solid #d1d5db;" />
        <p style="font-weight: bold;">Total: ${total}</p>
      </div>
      <p>We'll notify you once your subscription details are ready.</p>
      <p style="color: #6b7280; font-size: 14px;">Thank you for choosing SubStore Nepal!</p>
    </div>
  `;
}

export function credentialDeliveryEmail(orderNumber: string, productName: string, credentials: string) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #7c3aed;">SubStore Nepal</h2>
      <h3>Your Subscription is Ready! 🎬</h3>
      <p>Great news! Your <strong>${productName}</strong> credentials for order <strong>${orderNumber}</strong> are ready.</p>
      <div style="background: #f0fdf4; padding: 16px; border-radius: 8px; margin: 16px 0; border: 1px solid #bbf7d0;">
        <pre style="white-space: pre-wrap;">${credentials}</pre>
      </div>
      <p style="color: #dc2626; font-size: 14px;">⚠️ Please do not share these credentials with anyone.</p>
      <p>You can also view your credentials in your <a href="${process.env.NEXT_PUBLIC_APP_URL}/orders">order history</a>.</p>
    </div>
  `;
}

export function bankTransferPendingEmail(orderNumber: string, total: string) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #7c3aed;">SubStore Nepal</h2>
      <h3>Bank Transfer Received</h3>
      <p>We've received your bank transfer screenshot for order <strong>${orderNumber}</strong> (${total}).</p>
      <p>Our team will verify your payment within 24 hours. You'll receive a confirmation email once verified.</p>
      <p style="color: #6b7280; font-size: 14px;">Thank you for your patience!</p>
    </div>
  `;
}

export function paymentReceivedEmail(orderNumber: string, method: string, total: string) {
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #7c3aed;">SubStore Nepal</h2>
      <h3>Payment Confirmed ✅</h3>
      <p>Your payment of <strong>${total}</strong> via <strong>${method}</strong> for order <strong>${orderNumber}</strong> has been confirmed.</p>
      <p>We're now processing your order and will deliver your subscription details soon.</p>
    </div>
  `;
}
