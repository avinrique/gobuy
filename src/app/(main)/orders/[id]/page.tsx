'use client';

import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { CheckCircle, XCircle, Clock, Copy, AlertTriangle, Shield } from 'lucide-react';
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
      productImage: string;
      tier: string;
      price: number;
      quantity: number;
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
  } | null;
  credentials: { productName: string; tier: string; data: string }[];
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const paymentStatus = searchParams.get('payment');

  const [data, setData] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen bg-[#0a0a0a]"><Spinner className="py-20" /></div>;
  if (!data?.order) {
    return <div className="min-h-screen bg-[#0a0a0a] py-20 text-center text-gray-500">Order not found</div>;
  }

  const { order, payment, credentials } = data;

  const copyCredentials = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Payment result banner */}
        {paymentStatus === 'success' && (
          <div className="mb-6 flex items-center gap-3 rounded-xl bg-green-500/10 border border-green-500/20 p-4 text-green-400">
            <CheckCircle className="h-5 w-5" />
            <p className="text-sm font-medium">Payment successful! Your order is being processed.</p>
          </div>
        )}
        {paymentStatus === 'failed' && (
          <div className="mb-6 flex items-center gap-3 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-red-400">
            <XCircle className="h-5 w-5" />
            <p className="text-sm font-medium">Payment failed. Please try again or contact support.</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Order {order.orderNumber}</h1>
            <p className="text-sm text-gray-500">{formatDateTime(order.createdAt)}</p>
          </div>
          <Badge status={order.status} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Order Items */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Items</h2>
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
              <div className="border-t border-white/10 pt-3 flex justify-between">
                <span className="font-semibold text-white">Total</span>
                <span className="font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">{formatNPR(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Payment Info */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Payment</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="font-medium text-gray-300 capitalize">{order.paymentMethod.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <Badge status={payment?.status || 'pending'} />
              </div>
              {payment?.transactionId && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Transaction ID</span>
                  <span className="font-mono text-xs text-gray-400">{payment.transactionId}</span>
                </div>
              )}
            </div>

            {order.status === 'pending' && payment?.status === 'pending' && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-3 text-yellow-400">
                <Clock className="h-4 w-4 flex-shrink-0" />
                <p className="text-xs">
                  {order.paymentMethod === 'bank_transfer'
                    ? 'Your payment is being verified. This may take up to 24 hours.'
                    : 'Awaiting payment confirmation.'}
                </p>
              </div>
            )}
          </div>

          {/* Customer Info */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Customer</h2>
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-500">Name:</span> <span className="text-gray-300">{order.customerName}</span></p>
              <p><span className="text-gray-500">Email:</span> <span className="text-gray-300">{order.customerEmail}</span></p>
              <p><span className="text-gray-500">Phone:</span> <span className="text-gray-300">{order.customerPhone}</span></p>
            </div>
          </div>

          {/* Credentials */}
          {credentials.length > 0 && (
            <div className="rounded-2xl border border-green-500/30 bg-green-500/5 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-green-400" />
                <h2 className="text-lg font-semibold text-green-400">Your Credentials</h2>
              </div>
              <div className="space-y-4">
                {credentials.map((cred, i) => (
                  <div key={i} className="rounded-xl bg-[#0a0a0a] border border-white/10 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium text-white">{cred.productName} - {cred.tier}</p>
                      <button
                        onClick={() => copyCredentials(cred.data)}
                        className="text-gray-500 hover:text-white transition-colors"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap text-sm text-gray-300 font-mono bg-white/5 p-3 rounded-lg">
                      {cred.data}
                    </pre>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-red-400">
                <AlertTriangle className="h-3 w-3" />
                <span>Do not share these credentials with anyone.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
