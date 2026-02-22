'use client';

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

interface Product {
  _id: string;
  name: string;
  pricingTiers: { _id: string; duration: string }[];
}

interface StockSummary {
  _id: { productId: string; tierId: string; status: string };
  count: number;
}

const selectClass = 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50';

export default function AdminStockPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [summary, setSummary] = useState<StockSummary[]>([]);
  const [productMap, setProductMap] = useState<Record<string, string>>({});
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedTier, setSelectedTier] = useState('');
  const [stockType, setStockType] = useState<'shared_credentials' | 'gift_code'>('shared_credentials');
  const [credentials, setCredentials] = useState('');

  useEffect(() => {
    fetchStock();
    fetchProducts();
  }, []);

  const fetchStock = async () => {
    try {
      const res = await fetch('/api/admin/stock');
      const data = await res.json();
      setSummary(data.summary || []);
      setProductMap(data.productMap || {});
    } catch {
      toast.error('Failed to load stock');
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      setProducts(data.products || []);
    } catch {
      // silently fail
    }
  };

  const handleAddStock = async () => {
    if (!selectedProduct || !selectedTier || !credentials.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const credList = credentials
        .split('\n')
        .map((c) => c.trim())
        .filter((c) => c.length > 0);

      const res = await fetch('/api/admin/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct,
          tierId: selectedTier,
          type: stockType,
          credentials: credList,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(`Added ${data.count} stock items`);
        setShowModal(false);
        setCredentials('');
        fetchStock();
      } else {
        toast.error(data.error || 'Failed to add stock');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // Group summary by product
  const grouped: Record<string, Record<string, Record<string, number>>> = {};
  summary.forEach((s) => {
    const pid = s._id.productId;
    const tid = s._id.tierId;
    if (!grouped[pid]) grouped[pid] = {};
    if (!grouped[pid][tid]) grouped[pid][tid] = {};
    grouped[pid][tid][s._id.status] = s.count;
  });

  const selectedProductData = products.find((p) => p._id === selectedProduct);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Stock Management</h1>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Stock
        </button>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <p className="text-center text-gray-500 py-8">No stock items yet. Add credentials to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([productId, tiers]) => (
            <div key={productId} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="text-lg font-semibold text-white mb-4">{productMap[productId] || 'Unknown Product'}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="py-2 text-left text-xs font-medium uppercase text-gray-500">Tier</th>
                      <th className="py-2 text-center text-xs font-medium uppercase text-gray-500">Available</th>
                      <th className="py-2 text-center text-xs font-medium uppercase text-gray-500">Assigned</th>
                      <th className="py-2 text-center text-xs font-medium uppercase text-gray-500">Expired</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(tiers).map(([tierId, statuses]) => (
                      <tr key={tierId} className="border-b border-white/5">
                        <td className="py-2 font-medium text-gray-300">{tierId}</td>
                        <td className="py-2 text-center">
                          <Badge status="available" className="min-w-[40px]" />
                          <span className="ml-1 text-gray-300">{statuses.available || 0}</span>
                        </td>
                        <td className="py-2 text-center">
                          <Badge status="assigned" className="min-w-[40px]" />
                          <span className="ml-1 text-gray-300">{statuses.assigned || 0}</span>
                        </td>
                        <td className="py-2 text-center">
                          <Badge status="expired" className="min-w-[40px]" />
                          <span className="ml-1 text-gray-300">{statuses.expired || 0}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Stock" className="max-w-lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Product</label>
            <select
              value={selectedProduct}
              onChange={(e) => {
                setSelectedProduct(e.target.value);
                setSelectedTier('');
              }}
              className={selectClass}
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>

          {selectedProductData && (
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Pricing Tier</label>
              <select
                value={selectedTier}
                onChange={(e) => setSelectedTier(e.target.value)}
                className={selectClass}
              >
                <option value="">Select tier</option>
                {selectedProductData.pricingTiers.map((t) => (
                  <option key={t._id} value={t._id}>{t.duration}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Type</label>
            <select
              value={stockType}
              onChange={(e) => setStockType(e.target.value as 'shared_credentials' | 'gift_code')}
              className={selectClass}
            >
              <option value="shared_credentials">Shared Credentials</option>
              <option value="gift_code">Gift Code</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">
              Credentials (one per line)
            </label>
            <textarea
              value={credentials}
              onChange={(e) => setCredentials(e.target.value)}
              rows={6}
              placeholder={
                stockType === 'shared_credentials'
                  ? 'Email: user@example.com\nPassword: pass123\n\nEmail: user2@example.com\nPassword: pass456'
                  : 'GIFT-CODE-12345\nGIFT-CODE-67890'
              }
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-mono text-white placeholder:text-gray-600 focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50"
            />
            <p className="mt-1 text-xs text-gray-500">
              Each entry separated by a blank line will be stored as one stock item.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowModal(false)}
              className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddStock}
              disabled={loading}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Adding...' : 'Add Stock'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
