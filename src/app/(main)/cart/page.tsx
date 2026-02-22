'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatNPR } from '@/lib/formatters';

export default function CartPage() {
  const { items, total, removeItem, updateQuantity } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <ShoppingBag className="mx-auto h-16 w-16 text-gray-700" />
          <h2 className="mt-6 text-2xl font-bold text-white">Your cart is empty</h2>
          <p className="mt-2 text-gray-500">Browse our plans and add something!</p>
          <Link
            href="/products"
            className="mt-8 inline-flex rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25"
          >
            Browse Plans
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-white mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.tierId}`}
                className="flex gap-4 rounded-2xl border border-white/5 bg-white/[0.02] p-4"
              >
                <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-900">
                  {item.productImage && (
                    <Image src={item.productImage} alt={item.productName} fill className="object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link href={`/products/${item.productSlug}`} className="font-medium text-white hover:text-violet-400 transition-colors">
                        {item.productName}
                      </Link>
                      <p className="text-sm text-gray-500">{item.tier}</p>
                    </div>
                    <button onClick={() => removeItem(item.productId, item.tierId)} className="text-gray-600 hover:text-red-400 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.tierId, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="rounded-lg border border-white/10 bg-white/5 p-1.5 disabled:opacity-30"
                      >
                        <Minus className="h-3 w-3 text-gray-400" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium text-white">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.tierId, item.quantity + 1)}
                        className="rounded-lg border border-white/10 bg-white/5 p-1.5"
                      >
                        <Plus className="h-3 w-3 text-gray-400" />
                      </button>
                    </div>
                    <p className="font-bold text-white">{formatNPR(item.price * item.quantity)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 h-fit">
            <h3 className="font-semibold text-white mb-4">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span className="text-white">{formatNPR(total)}</span>
              </div>
              <div className="border-t border-white/10 pt-3 flex justify-between">
                <span className="font-semibold text-white">Total</span>
                <span className="text-lg font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                  {formatNPR(total)}
                </span>
              </div>
            </div>
            <Link href="/checkout">
              <button className="w-full mt-6 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 hover:from-violet-500 hover:to-fuchsia-500 transition-all">
                Proceed to Checkout
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
