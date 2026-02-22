'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { formatNPR } from '@/lib/formatters';
import { Upload, CreditCard, Building2, Wallet, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import Spinner from '@/components/ui/Spinner';

type PaymentMethod = 'esewa' | 'khalti' | 'bank_transfer';

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const { items, total, clearCart } = useCart();
  const esewaFormRef = useRef<HTMLFormElement>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('esewa');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [bankScreenshot, setBankScreenshot] = useState<File | null>(null);
  const [esewaData, setEsewaData] = useState<Record<string, string> | null>(null);
  const [esewaUrl, setEsewaUrl] = useState('');

  useEffect(() => {
    if (session?.user) {
      setCustomerName(session.user.name || '');
      setCustomerEmail(session.user.email || '');
    }
  }, [session]);

  useEffect(() => {
    if (sessionStatus === 'unauthenticated') {
      router.push('/login?callbackUrl=/checkout');
    }
  }, [sessionStatus, router]);

  useEffect(() => {
    if (esewaData && esewaFormRef.current) {
      esewaFormRef.current.submit();
    }
  }, [esewaData]);

  const inputClass = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50';

  if (sessionStatus === 'loading') return <div className="min-h-screen bg-[#0a0a0a]"><Spinner className="py-20" /></div>;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] py-20 text-center">
        <ShoppingBag className="mx-auto h-16 w-16 text-gray-700" />
        <p className="mt-4 text-lg font-medium text-white">Your cart is empty</p>
        <p className="mt-1 text-sm text-gray-500">Add some products before checking out.</p>
        <button
          onClick={() => router.push('/products')}
          className="mt-6 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-500 transition-colors"
        >
          Browse Products
        </button>
      </div>
    );
  }

  const handleCheckout = async () => {
    if (!customerName || !customerEmail || !customerPhone) {
      toast.error('Please fill in all customer details');
      return;
    }

    setLoading(true);

    try {
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          paymentMethod,
          customerName,
          customerEmail,
          customerPhone,
        }),
      });

      if (!orderRes.ok) {
        const err = await orderRes.json();
        toast.error(err.error || 'Failed to create order');
        setLoading(false);
        return;
      }

      const { order, transactionId } = await orderRes.json();
      clearCart();

      if (paymentMethod === 'esewa') {
        const res = await fetch('/api/payments/esewa/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: order.total,
            transactionId,
            orderId: order._id,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setEsewaUrl(data.paymentUrl);
          setEsewaData(data.paymentData);
          return;
        }
        toast.error('Failed to initiate eSewa payment');
      } else if (paymentMethod === 'khalti') {
        const res = await fetch('/api/payments/khalti/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: order.total,
            orderId: order._id,
            orderNumber: order.orderNumber,
            customerName,
            customerEmail,
            customerPhone,
          }),
        });
        const data = await res.json();
        if (res.ok && data.payment_url) {
          window.location.href = data.payment_url;
          return;
        }
        toast.error('Failed to initiate Khalti payment');
      } else if (paymentMethod === 'bank_transfer') {
        if (bankScreenshot) {
          const formData = new FormData();
          formData.append('orderId', order._id);
          formData.append('screenshot', bankScreenshot);

          await fetch('/api/payments/bank-transfer', {
            method: 'POST',
            body: formData,
          });
        }
        toast.success('Order placed! We will verify your payment.');
        router.push(`/orders/${order._id}`);
        return;
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const paymentMethods = [
    { id: 'esewa' as const, label: 'eSewa', desc: 'Pay with your eSewa wallet', icon: Wallet, color: 'text-green-400', bg: 'bg-green-500/10' },
    { id: 'khalti' as const, label: 'Khalti', desc: 'Pay with your Khalti wallet', icon: CreditCard, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { id: 'bank_transfer' as const, label: 'Bank Transfer', desc: 'Manual transfer & upload screenshot', icon: Building2, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-white mb-8">Checkout</h1>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Info */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Customer Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Full Name</label>
                  <input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Phone</label>
                  <input
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    required
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Payment Method</h2>
              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <label
                    key={method.id}
                    className={`flex items-center gap-4 rounded-xl border-2 p-4 cursor-pointer transition-all ${
                      paymentMethod === method.id
                        ? 'border-violet-500 bg-violet-500/10'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={() => setPaymentMethod(method.id)}
                      className="text-violet-600 focus:ring-violet-500 bg-transparent border-white/20"
                    />
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${method.bg}`}>
                      <method.icon className={`h-5 w-5 ${method.color}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{method.label}</p>
                      <p className="text-xs text-gray-500">{method.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {paymentMethod === 'bank_transfer' && (
                <div className="mt-4 rounded-xl bg-blue-500/10 border border-blue-500/20 p-4">
                  <h3 className="text-sm font-medium text-blue-400 mb-2">Bank Details</h3>
                  <div className="text-sm text-blue-300/80 space-y-1">
                    <p><span className="text-blue-300">Bank:</span> Nepal Investment Mega Bank</p>
                    <p><span className="text-blue-300">Account Name:</span> SubStore Nepal Pvt Ltd</p>
                    <p><span className="text-blue-300">Account Number:</span> 01234567890123</p>
                    <p><span className="text-blue-300">Branch:</span> Kathmandu Main Branch</p>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-blue-400 mb-2">
                      Upload Payment Screenshot
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-blue-500/30 bg-blue-500/5 px-4 py-3 text-sm text-blue-400 hover:bg-blue-500/10 transition-colors">
                      <Upload className="h-4 w-4" />
                      {bankScreenshot ? bankScreenshot.name : 'Choose file'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => setBankScreenshot(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-white mb-4">Order Summary</h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.tierId}`} className="flex justify-between text-sm">
                    <div>
                      <p className="font-medium text-white">{item.productName}</p>
                      <p className="text-gray-500">{item.tier} x {item.quantity}</p>
                    </div>
                    <p className="font-medium text-gray-300">{formatNPR(item.price * item.quantity)}</p>
                  </div>
                ))}
                <div className="border-t border-white/10 pt-3 flex justify-between text-base">
                  <span className="font-semibold text-white">Total</span>
                  <span className="font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">{formatNPR(total)}</span>
                </div>
              </div>
              <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full mt-6 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:from-violet-500 hover:to-fuchsia-500 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  paymentMethod === 'bank_transfer' ? 'Place Order' : `Pay ${formatNPR(total)}`
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Hidden eSewa form */}
        {esewaData && (
          <form ref={esewaFormRef} action={esewaUrl} method="POST" className="hidden">
            {Object.entries(esewaData).map(([key, value]) => (
              <input key={key} type="hidden" name={key} value={value} />
            ))}
          </form>
        )}
      </div>
    </div>
  );
}
