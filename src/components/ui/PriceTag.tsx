import { cn } from '@/lib/utils';
import { formatNPR } from '@/lib/formatters';

interface PriceTagProps {
  price: number;
  originalPrice?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function PriceTag({ price, originalPrice, size = 'md', className }: PriceTagProps) {
  const sizes = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className={cn('font-bold text-violet-600', sizes[size])}>{formatNPR(price)}</span>
      {originalPrice && originalPrice > price && (
        <>
          <span className="text-sm text-gray-400 line-through">{formatNPR(originalPrice)}</span>
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
            {discount}% off
          </span>
        </>
      )}
    </div>
  );
}
