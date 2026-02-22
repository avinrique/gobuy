import Link from 'next/link';
import Image from 'next/image';
import { getPlatform } from '@/lib/platforms';

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    shortDescription: string;
    platform: string;
    image: string;
    pricingTiers: { duration: string; price: number; originalPrice?: number }[];
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const platform = getPlatform(product.platform);
  const lowestTier = product.pricingTiers.reduce(
    (min, tier) => (tier.price < min.price ? tier : min),
    product.pricingTiers[0]
  );
  const discount = lowestTier.originalPrice
    ? Math.round(((lowestTier.originalPrice - lowestTier.price) / lowestTier.originalPrice) * 100)
    : 0;

  return (
    <Link href={`/products/${product.slug}`}>
      <div className="group relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 transition-all duration-300">
        {/* Image */}
        <div className="relative aspect-[16/10] overflow-hidden">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className={`flex h-full items-center justify-center bg-gradient-to-br ${platform.gradient}`}>
              <span className="text-5xl">{platform.icon}</span>
            </div>
          )}
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Platform badge */}
          <div className="absolute top-3 left-3">
            <div
              className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white backdrop-blur-md"
              style={{ background: `${platform.color}CC` }}
            >
              <span>{platform.icon}</span>
              {product.platform}
            </div>
          </div>

          {/* Discount badge */}
          {discount > 0 && (
            <div className="absolute top-3 right-3">
              <div className="rounded-full bg-green-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg shadow-green-500/25">
                -{discount}%
              </div>
            </div>
          )}

          {/* Price overlay */}
          <div className="absolute bottom-3 left-3 right-3">
            <h3 className="text-lg font-bold text-white mb-1 drop-shadow-lg">
              {product.name}
            </h3>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-sm text-gray-500 line-clamp-2 mb-4">{product.shortDescription}</p>

          <div className="flex items-end justify-between">
            <div>
              <span className="text-xs text-gray-600">Starting at</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-white">
                  Rs. {lowestTier.price.toLocaleString('en-IN')}
                </span>
                {lowestTier.originalPrice && (
                  <span className="text-sm text-gray-600 line-through">
                    Rs. {lowestTier.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-600">/{lowestTier.duration}</span>
            </div>

            <div className="rounded-xl bg-violet-600/20 px-4 py-2 text-xs font-semibold text-violet-400 group-hover:bg-violet-600 group-hover:text-white transition-all">
              View Plans
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
