import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export default function Card({ children, className }: CardProps) {
  return (
    <div className={cn('rounded-xl border border-white/10 bg-white/[0.03] p-6', className)}>
      {children}
    </div>
  );
}
