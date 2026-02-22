'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, ArrowRight } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { formatNPR, formatDate } from '@/lib/formatters';

interface Order {
  _id: string;
  orderNumber: string;
  total: number;
  status: string;
  paymentMethod: string;
  items: { productName: string; tier: string; quantity: number }[];
  createdAt: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/orders')
      .then((res) => res.json())
      .then((data) => {
        setOrders(data.orders || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen bg-[#0a0a0a]"><Spinner className="py-20" /></div>;

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] py-20 text-center">
        <Package className="mx-auto h-16 w-16 text-gray-700" />
        <h2 className="mt-4 text-xl font-semibold text-white">No orders yet</h2>
        <p className="mt-2 text-gray-500">Browse our products to place your first order.</p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-500 transition-colors"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-white mb-6">My Orders</h1>
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order._id} href={`/orders/${order._id}`}>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-6 hover:border-violet-500/30 hover:bg-white/[0.05] transition-all group">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-3">
                      <p className="font-semibold text-white">{order.orderNumber}</p>
                      <Badge status={order.status} />
                    </div>
                    <p className="mt-1 text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-lg font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">{formatNPR(order.total)}</p>
                    <ArrowRight className="h-4 w-4 text-gray-600 group-hover:text-violet-400 transition-colors" />
                  </div>
                </div>
                <div className="mt-3 text-sm text-gray-500">
                  {order.items.map((item, i) => (
                    <span key={i}>
                      {item.productName} ({item.tier}) x{item.quantity}
                      {i < order.items.length - 1 && ' • '}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
