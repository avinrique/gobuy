import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Stock from '@/models/Stock';
import Product from '@/models/Product';
import { auth } from '@/lib/auth';
import { encrypt } from '@/lib/encryption';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');
    const status = searchParams.get('status');

    const filter: Record<string, unknown> = {};
    if (productId) filter.productId = productId;
    if (status && status !== 'all') filter.status = status;

    const stocks = await Stock.find(filter)
      .populate('productId', 'name slug')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    // Get summary counts grouped by product and tier
    const summary = await Stock.aggregate([
      { $group: {
        _id: { productId: '$productId', tierId: '$tierId', status: '$status' },
        count: { $sum: 1 },
      }},
    ]);

    // Get product names for the summary
    const productIds = Array.from(new Set(summary.map((s) => s._id.productId.toString())));
    const products = await Product.find({ _id: { $in: productIds } }).select('name').lean();
    const productMap = Object.fromEntries(products.map((p) => [p._id.toString(), p.name]));

    return NextResponse.json({ stocks, summary, productMap });
  } catch (error) {
    console.error('Admin stock GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch stock' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId, tierId, type, credentials } = await req.json();

    if (!productId || !tierId || !type || !credentials?.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await connectDB();

    const stockItems = credentials.map((cred: string) => {
      const { encryptedData, iv } = encrypt(cred);
      return {
        productId,
        tierId,
        type,
        encryptedData,
        iv,
        status: 'available',
      };
    });

    const result = await Stock.insertMany(stockItems);
    return NextResponse.json(
      { message: `Added ${result.length} stock items`, count: result.length },
      { status: 201 }
    );
  } catch (error) {
    console.error('Admin stock POST error:', error);
    return NextResponse.json({ error: 'Failed to add stock' }, { status: 500 });
  }
}
