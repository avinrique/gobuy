'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import { formatNPR, formatDate } from '@/lib/formatters';
import toast from 'react-hot-toast';

interface PaymentItem {
  _id: string;
  orderId: { _id: string; orderNumber: string } | null;
  userId: { _id: string; name: string; email: string } | null;
  method: string;
  status: string;
  amount: number;
  transactionId: string;
  screenshotUrl?: string;
  createdAt: string;
}

const selectClass = 'rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (methodFilter !== 'all') params.set('method', methodFilter);

      try {
        const res = await fetch(`/api/admin/payments?${params}`);
        const data = await res.json();
        setPayments(data.payments || []);
      } catch {
        toast.error('Failed to load payments');
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, [statusFilter, methodFilter]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Payments</h1>

      <div className="mb-6 flex flex-wrap gap-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={selectClass}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="verified">Verified</option>
          <option value="failed">Failed</option>
        </select>
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className={selectClass}
        >
          <option value="all">All Methods</option>
          <option value="esewa">eSewa</option>
          <option value="khalti">Khalti</option>
          <option value="bank_transfer">Bank Transfer</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02]">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10">
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Order</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Method</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500">Loading...</td></tr>
            ) : payments.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500">No payments found</td></tr>
            ) : (
              payments.map((p) => (
                <tr key={p._id} className="hover:bg-white/[0.03] transition-colors">
                  <td className="px-6 py-4">
                    {p.orderId ? (
                      <Link
                        href={`/admin/orders/${p.orderId._id}`}
                        className="text-sm font-medium text-violet-400 hover:text-violet-300"
                      >
                        {p.orderId.orderNumber}
                      </Link>
                    ) : (
                      <span className="text-sm text-gray-500">N/A</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">{p.userId?.name || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-300">{formatNPR(p.amount)}</td>
                  <td className="px-6 py-4 text-sm text-gray-400 capitalize">{p.method.replace('_', ' ')}</td>
                  <td className="px-6 py-4"><Badge status={p.status} /></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{formatDate(p.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
