import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Payment from '@/models/Payment';
import { uploadImage } from '@/lib/cloudinary';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const orderId = formData.get('orderId') as string;
    const screenshot = formData.get('screenshot') as File;

    if (!orderId || !screenshot) {
      return NextResponse.json({ error: 'Missing orderId or screenshot' }, { status: 400 });
    }

    // Upload screenshot to Cloudinary
    const bytes = await screenshot.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${screenshot.type};base64,${buffer.toString('base64')}`;
    const screenshotUrl = await uploadImage(base64, 'substore/bank-transfers');

    await connectDB();
    await Payment.findOneAndUpdate(
      { orderId },
      { screenshotUrl, status: 'pending' }
    );

    return NextResponse.json({ message: 'Screenshot uploaded. Awaiting verification.', screenshotUrl });
  } catch (error) {
    console.error('Bank transfer upload error:', error);
    return NextResponse.json({ error: 'Failed to upload screenshot' }, { status: 500 });
  }
}
