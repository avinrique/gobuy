'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import slugify from 'slugify';
import { Plus, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

interface PricingTier {
  duration: string;
  price: number;
  originalPrice?: number;
}

interface ProductData {
  _id?: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  category: string;
  platform: string;
  deliveryType: string;
  image: string;
  features: { label: string; value: string }[];
  pricingTiers: PricingTier[];
  isActive: boolean;
  isFeatured: boolean;
}

const PLATFORMS = ['Netflix', 'Spotify', 'YouTube Premium', 'Amazon Prime', 'Disney+', 'HBO Max', 'Apple TV+', 'Other'];
const CATEGORIES = ['Streaming', 'Music', 'Gaming', 'Productivity', 'VPN', 'Other'];
const DELIVERY_TYPES = [
  { value: 'shared_credentials', label: 'Shared Credentials' },
  { value: 'gift_code', label: 'Gift Code' },
  { value: 'both', label: 'Both' },
];

const inputClass = 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50';
const selectClass = 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50';
const labelClass = 'block text-sm font-medium text-gray-400 mb-1';

export default function ProductForm({ product }: { product?: ProductData }) {
  const router = useRouter();
  const isEditing = !!product?._id;

  const [form, setForm] = useState<ProductData>({
    name: product?.name || '',
    slug: product?.slug || '',
    description: product?.description || '',
    shortDescription: product?.shortDescription || '',
    category: product?.category || 'Streaming',
    platform: product?.platform || '',
    deliveryType: product?.deliveryType || 'shared_credentials',
    image: product?.image || '',
    features: product?.features || [{ label: '', value: '' }],
    pricingTiers: product?.pricingTiers || [{ duration: '1 Month', price: 0 }],
    isActive: product?.isActive ?? true,
    isFeatured: product?.isFeatured ?? false,
  });

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleNameChange = (name: string) => {
    setForm({
      ...form,
      name,
      slug: isEditing ? form.slug : slugify(name, { lower: true, strict: true }),
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'substore/products');

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        setForm({ ...form, image: data.url });
        toast.success('Image uploaded');
      } else {
        toast.error(data.error || 'Upload failed');
      }
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const addTier = () => {
    setForm({ ...form, pricingTiers: [...form.pricingTiers, { duration: '', price: 0 }] });
  };

  const removeTier = (index: number) => {
    setForm({ ...form, pricingTiers: form.pricingTiers.filter((_, i) => i !== index) });
  };

  const updateTier = (index: number, field: keyof PricingTier, value: string | number) => {
    const tiers = [...form.pricingTiers];
    tiers[index] = { ...tiers[index], [field]: value };
    setForm({ ...form, pricingTiers: tiers });
  };

  const addFeature = () => {
    setForm({ ...form, features: [...form.features, { label: '', value: '' }] });
  };

  const removeFeature = (index: number) => {
    setForm({ ...form, features: form.features.filter((_, i) => i !== index) });
  };

  const updateFeature = (index: number, field: 'label' | 'value', value: string) => {
    const features = [...form.features];
    features[index] = { ...features[index], [field]: value };
    setForm({ ...form, features });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      features: form.features.filter((f) => f.label && f.value),
      pricingTiers: form.pricingTiers.map((t) => ({
        ...t,
        price: Number(t.price),
        originalPrice: t.originalPrice ? Number(t.originalPrice) : undefined,
      })),
    };

    try {
      const url = isEditing ? `/api/products/${product._id}` : '/api/products';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(isEditing ? 'Product updated!' : 'Product created!');
        router.push('/admin/products');
      } else {
        const data = await res.json();
        toast.error(data.error || 'Something went wrong');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* Basic Info */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Basic Info</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Product Name</label>
            <input
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Slug</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Platform</label>
            <select
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              className={selectClass}
              required
            >
              <option value="">Select platform</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={selectClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Delivery Type</label>
            <select
              value={form.deliveryType}
              onChange={(e) => setForm({ ...form, deliveryType: e.target.value })}
              className={selectClass}
            >
              {DELIVERY_TYPES.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4">
          <label className={labelClass}>Short Description</label>
          <input
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            required
            className={inputClass}
          />
        </div>
        <div className="mt-4">
          <label className={labelClass}>Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4}
            className={`${inputClass} resize-none`}
            required
          />
        </div>
      </div>

      {/* Image */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Image</h2>
        <div className="flex items-center gap-4">
          {form.image && (
            <img src={form.image} alt="Product" className="h-20 w-20 rounded-lg object-cover" />
          )}
          <label className="cursor-pointer">
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-white/20 px-4 py-3 text-sm text-gray-400 hover:border-violet-500/50 hover:text-violet-400 transition-colors">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload Image'}
            </div>
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
          <span className="text-xs text-gray-500">or</span>
          <input
            placeholder="Paste image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className={`${inputClass} flex-1`}
          />
        </div>
      </div>

      {/* Pricing Tiers */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Pricing Tiers</h2>
          <button
            type="button"
            onClick={addTier}
            className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-sm font-medium text-gray-300 hover:bg-white/5 transition-colors"
          >
            <Plus className="h-4 w-4" /> Add Tier
          </button>
        </div>
        <div className="space-y-3">
          {form.pricingTiers.map((tier, i) => (
            <div key={i} className="flex items-end gap-3">
              <div className="flex-1">
                <label className={labelClass}>Duration</label>
                <input
                  placeholder="e.g., 1 Month"
                  value={tier.duration}
                  onChange={(e) => updateTier(i, 'duration', e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
              <div className="flex-1">
                <label className={labelClass}>Price (NPR)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={tier.price || ''}
                  onChange={(e) => updateTier(i, 'price', Number(e.target.value))}
                  required
                  className={inputClass}
                />
              </div>
              <div className="flex-1">
                <label className={labelClass}>Original Price</label>
                <input
                  type="number"
                  placeholder="Optional"
                  value={tier.originalPrice || ''}
                  onChange={(e) => updateTier(i, 'originalPrice', Number(e.target.value))}
                  className={inputClass}
                />
              </div>
              {form.pricingTiers.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeTier(i)}
                  className="mb-0.5 rounded-lg p-2 text-gray-500 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Features</h2>
          <button
            type="button"
            onClick={addFeature}
            className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-sm font-medium text-gray-300 hover:bg-white/5 transition-colors"
          >
            <Plus className="h-4 w-4" /> Add Feature
          </button>
        </div>
        <div className="space-y-3">
          {form.features.map((feature, i) => (
            <div key={i} className="flex items-end gap-3">
              <div className="flex-1">
                <label className={labelClass}>Label</label>
                <input
                  placeholder="e.g., Resolution"
                  value={feature.label}
                  onChange={(e) => updateFeature(i, 'label', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex-1">
                <label className={labelClass}>Value</label>
                <input
                  placeholder="e.g., 4K Ultra HD"
                  value={feature.value}
                  onChange={(e) => updateFeature(i, 'value', e.target.value)}
                  className={inputClass}
                />
              </div>
              <button
                type="button"
                onClick={() => removeFeature(i)}
                className="mb-0.5 rounded-lg p-2 text-gray-500 hover:bg-red-500/10 hover:text-red-400 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Options */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Options</h2>
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-white/20 bg-transparent text-violet-600 focus:ring-violet-500"
            />
            Active
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="rounded border-white/20 bg-transparent text-violet-600 focus:ring-violet-500"
            />
            Featured
          </label>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Saving...' : isEditing ? 'Update Product' : 'Create Product'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-white/5 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
