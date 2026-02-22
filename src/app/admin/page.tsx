'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DollarSign, ShoppingCart, Users, AlertTriangle, Package } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { formatNPR, formatDate } from '@/lib/formatters';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface DashboardData {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  pendingOrders: number;
  lowStockProducts: number;
  recentOrders: {
    _id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
  }[];
  revenueByMonth: { month: string; revenue: number }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Spinner className="py-20" />;
  if (!data) return <p className="py-20 text-center text-gray-500">Failed to load dashboard</p>;

  const stats = [
    { label: 'Total Revenue', value: formatNPR(data.totalRevenue), icon: DollarSign, color: 'bg-green-500/10 text-green-400' },
    { label: 'Total Orders', value: data.totalOrders, icon: ShoppingCart, color: 'bg-blue-500/10 text-blue-400' },
    { label: 'Total Users', value: data.totalUsers, icon: Users, color: 'bg-violet-500/10 text-violet-400' },
    { label: 'Pending Orders', value: data.pendingOrders, icon: Package, color: 'bg-yellow-500/10 text-yellow-400' },
    { label: 'Low Stock', value: data.lowStockProducts, icon: AlertTriangle, color: 'bg-red-500/10 text-red-400' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-5 flex items-center gap-4">
            <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-xl font-bold text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Revenue Chart */}
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Revenue Overview</h2>
          {data.revenueByMonth.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="month" fontSize={12} tick={{ fill: '#6b7280' }} />
                <YAxis fontSize={12} tickFormatter={(v) => `Rs.${(v / 1000).toFixed(0)}k`} tick={{ fill: '#6b7280' }} />
                <Tooltip
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(value: any) => [formatNPR(Number(value)), 'Revenue']}
                  contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  labelStyle={{ color: '#9ca3af' }}
                />
                <Bar dataKey="revenue" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-12 text-center text-gray-500">No revenue data yet</p>
          )}
        </div>

        {/* Recent Orders */}
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm text-violet-400 hover:text-violet-300">
              View all
            </Link>
          </div>
          {data.recentOrders.length > 0 ? (
            <div className="space-y-3">
              {data.recentOrders.map((order) => (
                <Link key={order._id} href={`/admin/orders/${order._id}`}>
                  <div className="flex items-center justify-between rounded-lg p-3 hover:bg-white/5 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-white">{order.orderNumber}</p>
                      <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-300">{formatNPR(order.total)}</p>
                      <Badge status={order.status} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="py-12 text-center text-gray-500">No orders yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
