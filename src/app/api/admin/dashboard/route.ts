import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/models/Order';
import User from '@/models/User';
import Stock from '@/models/Stock';
import { auth } from '@/lib/auth';

export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const [
      totalOrders,
      pendingOrders,
      totalUsers,
      totalRevenue,
      recentOrders,
      revenueByMonth,
      lowStockCount,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['pending', 'processing'] } }),
      User.countDocuments({ role: 'user' }),
      Order.aggregate([
        { $match: { status: { $in: ['processing', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('orderNumber total status createdAt')
        .lean(),
      Order.aggregate([
        { $match: { status: { $in: ['processing', 'completed'] } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            revenue: { $sum: '$total' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      // Count products with low stock (less than 3 available)
      Stock.aggregate([
        { $match: { status: 'available' } },
        { $group: { _id: { productId: '$productId', tierId: '$tierId' }, count: { $sum: 1 } } },
        { $match: { count: { $lt: 3 } } },
        { $count: 'total' },
      ]),
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return NextResponse.json({
      totalRevenue: totalRevenue[0]?.total || 0,
      totalOrders,
      totalUsers,
      pendingOrders,
      lowStockProducts: lowStockCount[0]?.total || 0,
      recentOrders,
      revenueByMonth: revenueByMonth.map((r) => ({
        month: `${months[r._id.month - 1]} ${r._id.year}`,
        revenue: r.revenue,
      })),
    });
  } catch (error) {
    console.error('Dashboard GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}
