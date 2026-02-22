'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Check, ArrowLeft, Clock, Shield, Zap } from 'lucide-react';
import Spinner from '@/components/ui/Spinner';
import { useCart } from '@/context/CartContext';
import { getPlatform } from '@/lib/platforms';

interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  platform: string;
  deliveryType: string;
  image: string;
  features: { label: string; value: string }[];
  pricingTiers: { _id: string; duration: string; price: number; originalPrice?: number }[];
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTier, setSelectedTier] = useState(0);

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data._id) setProduct(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="min-h-screen bg-[#0a0a0a]"><Spinner className="py-20" /></div>;
  if (!product) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] py-20 text-center">
        <p className="text-lg font-medium text-white">Product not found</p>
      </div>
    );
  }

  const platform = getPlatform(product.platform);
  const tier = product.pricingTiers[selectedTier];
  const discount = tier.originalPrice
    ? Math.round(((tier.originalPrice - tier.price) / tier.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    addItem({
      productId: product._id,
      productName: product.name,
      productImage: product.image,
      productSlug: product.slug,
      tier: tier.duration,
      tierId: tier._id,
      price: tier.price,
      quantity: 1,
    });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Back button */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Link href="/products" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Plans
        </Link>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* Image */}
          <div className="relative">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl">
              {product.image ? (
                <Image src={product.image} alt={product.name} fill className="object-cover" />
              ) : (
                <div className={`flex h-full items-center justify-center bg-gradient-to-br ${platform.gradient}`}>
                  <span className="text-8xl">{platform.icon}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>
          </div>

          {/* Details */}
          <div>
            {/* Platform badge */}
            <div
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-white mb-4"
              style={{ background: `${platform.color}33`, border: `1px solid ${platform.color}55` }}
            >
              <span>{platform.icon}</span>
              {product.platform}
            </div>

            <h1 className="text-3xl font-bold text-white sm:text-4xl">{product.name}</h1>
            <p className="mt-3 text-gray-400 leading-relaxed">{product.shortDescription}</p>

            {/* Pricing Tiers */}
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Select Your Plan</h3>
              <div className="grid grid-cols-2 gap-3">
                {product.pricingTiers.map((t, i) => {
                  const tierDiscount = t.originalPrice
                    ? Math.round(((t.originalPrice - t.price) / t.originalPrice) * 100)
                    : 0;

                  return (
                    <button
                      key={t._id}
                      onClick={() => setSelectedTier(i)}
                      className={`relative rounded-2xl border-2 p-4 text-left transition-all ${
                        selectedTier === i
                          ? 'border-violet-500 bg-violet-500/10'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                      }`}
                    >
                      {tierDiscount > 0 && (
                        <span className="absolute -top-2 -right-2 rounded-full bg-green-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          -{tierDiscount}%
                        </span>
                      )}
                      <p className="text-sm font-medium text-gray-400">{t.duration}</p>
                      <p className="text-xl font-bold text-white mt-1">
                        Rs. {t.price.toLocaleString('en-IN')}
                      </p>
                      {t.originalPrice && (
                        <p className="text-xs text-gray-600 line-through mt-0.5">
                          Rs. {t.originalPrice.toLocaleString('en-IN')}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add to Cart */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-4 text-sm font-semibold text-white shadow-2xl shadow-violet-500/25 hover:shadow-violet-500/40 hover:from-violet-500 hover:to-fuchsia-500 transition-all"
              >
                <ShoppingCart className="h-5 w-5" />
                Add to Cart &mdash; Rs. {tier.price.toLocaleString('en-IN')}
                {discount > 0 && <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">Save {discount}%</span>}
              </button>
            </div>

            {/* Quick info */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: Zap, text: '5-30 min delivery', color: 'text-yellow-400' },
                { icon: Shield, text: 'Secure & encrypted', color: 'text-green-400' },
                { icon: Clock, text: 'Instant activation', color: 'text-blue-400' },
              ].map((info) => (
                <div key={info.text} className="flex items-center gap-2 rounded-xl bg-white/[0.03] border border-white/5 px-3 py-2.5">
                  <info.icon className={`h-4 w-4 ${info.color} flex-shrink-0`} />
                  <span className="text-xs text-gray-400">{info.text}</span>
                </div>
              ))}
            </div>

            {/* Features */}
            {product.features.length > 0 && (
              <div className="mt-8">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">What&apos;s Included</h3>
                <div className="space-y-3">
                  {product.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500/10">
                        <Check className="h-3.5 w-3.5 text-green-400" />
                      </div>
                      <span className="text-sm text-gray-300">
                        <span className="font-medium text-white">{f.label}:</span> {f.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Delivery info */}
            <div className="mt-8 rounded-2xl border border-white/5 bg-white/[0.02] p-5">
              <p className="text-sm text-gray-400">
                <span className="font-medium text-white">Delivery:</span>{' '}
                {product.deliveryType === 'shared_credentials'
                  ? 'Shared credentials (email & password) delivered to your account'
                  : product.deliveryType === 'gift_code'
                  ? 'Gift/redeem code sent to your email'
                  : 'Credentials or gift code based on availability'}
              </p>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-16 max-w-3xl">
          <h2 className="text-xl font-bold text-white mb-4">About This Plan</h2>
          <p className="text-gray-400 leading-relaxed whitespace-pre-wrap">{product.description}</p>
        </div>
      </div>
    </div>
  );
}
