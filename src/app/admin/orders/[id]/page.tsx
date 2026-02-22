'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle, Truck, XCircle, ArrowLeft } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { formatNPR, formatDateTime } from '@/lib/formatters';
import toast from 'react-hot-toast';

interface OrderDetail {
  order: {
    _id: string;
    orderNumber: string;
    items: {
      productName: string;
      tier: string;
      price: number;
      quantity: number;
      stockIds: string[];
    }[];
    total: number;
    status: string;
    paymentMethod: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    createdAt: string;
  };
  payment: {
    status: string;
    method: string;
    transactionId: string;
    screenshotUrl?: string;
    amount: number;
  } | null;
  stockInfo: {
    productName: string;
    tier: string;
    needed: number;
    available: number;
    assigned: number;
  }[];
}

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  const fetchOrder = () => {
    fetch(`/api/admin/orders/${id}`)
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAction = async (action: string) => {
    if (action === 'cancel' && !confirm('Are you sure you want to cancel this order?')) return;

    setActionLoading(action);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      const result = await res.json();
      if (res.ok) {
        toast.success(result.message);
        fetchOrder();
      } else {
        toast.error(result.error || 'Action failed');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setActionLoading('');
    }
  };

  if (loading) return <Spinner className="py-20" />;
  if (!data?.order) return <p className="py-20 text-center text-gray-500">Order not found</p>;

  const { order, payment, stockInfo } = data;

  return (
    <div>
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-white mb-4 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Orders
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">{order.orderNumber}</h1>
          <p className="text-sm text-gray-500">{formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge status={order.status} />
          {order.status === 'pending' && order.paymentMethod === 'bank_transfer' && (
            <button
              onClick={() => handleAction('approve')}
              disabled={actionLoading === 'approve'}
              className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-500 disabled:opacity-50 transition-colors"
            >
              <CheckCircle className="h-4 w-4" /> Approve
            </button>
          )}
          {order.status === 'processing' && (
            <button
              onClick={() => handleAction('deliver')}
              disabled={actionLoading === 'deliver'}
              className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50 transition-colors"
            >
              <Truck className="h-4 w-4" /> Deliver
            </button>
          )}
          {['pending', 'processing'].includes(order.status) && (
            <button
              onClick={() => handleAction('cancel')}
              disabled={actionLoading === 'cancel'}
              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50 transition-colors"
            >
              <XCircle className="h-4 w-4" /> Cancel
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Order Items</h2>
          <div className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <div>
                  <p className="font-medium text-white">{item.productName}</p>
                  <p className="text-gray-500">{item.tier} x {item.quantity}</p>
                </div>
                <p className="font-medium text-gray-300">{formatNPR(item.price * item.quantity)}</p>
              </div>
            ))}
            <div className="border-t border-white/10 pt-3 flex justify-between font-semibold">
              <span className="text-white">Total</span>
              <span className="text-violet-400">{formatNPR(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Customer</h2>
          <div className="space-y-2 text-sm">
            <p><span className="text-gray-500">Name:</span> <span className="text-gray-300">{order.customerName}</span></p>
            <p><span className="text-gray-500">Email:</span> <span className="text-gray-300">{order.customerEmail}</span></p>
            <p><span className="text-gray-500">Phone:</span> <span className="text-gray-300">{order.customerPhone}</span></p>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Payment</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Method</span>
              <span className="text-gray-300 capitalize">{order.paymentMethod.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <Badge status={payment?.status || 'pending'} />
            </div>
            {payment?.transactionId && (
              <div className="flex justify-between">
                <span className="text-gray-500">Transaction</span>
                <span className="font-mono text-xs text-gray-400">{payment.transactionId}</span>
              </div>
            )}
          </div>
          {payment?.screenshotUrl && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-400 mb-2">Bank Transfer Screenshot</p>
              <img
                src={payment.screenshotUrl}
                alt="Payment screenshot"
                className="rounded-lg border border-white/10 max-h-64 object-contain"
              />
            </div>
          )}
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Stock Availability</h2>
          <div className="space-y-3">
            {stockInfo.map((info, i) => (
              <div key={i} className="text-sm">
                <p className="font-medium text-white">{info.productName} - {info.tier}</p>
                <div className="mt-1 flex gap-4 text-xs">
                  <span className="text-gray-500">Needed: {info.needed}</span>
                  <span className={info.available >= info.needed ? 'text-green-400' : 'text-red-400'}>
                    Available: {info.available}
                  </span>
                  <span className="text-blue-400">Assigned: {info.assigned}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
