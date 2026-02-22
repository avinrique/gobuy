'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';
import Spinner from '@/components/ui/Spinner';

export default function EditProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner className="py-20" />;
  if (!product) return <p className="py-20 text-center text-gray-500">Product not found</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Edit Product</h1>
      <ProductForm product={product} />
    </div>
  );
}
