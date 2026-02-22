export type UserRole = 'user' | 'admin';

export type DeliveryType = 'shared_credentials' | 'gift_code' | 'both';

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded';

export type PaymentMethod = 'esewa' | 'khalti' | 'bank_transfer';

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded' | 'verified';

export type StockStatus = 'available' | 'assigned' | 'expired';

export interface PricingTier {
  duration: string;
  price: number;
  originalPrice?: number;
  stockCount?: number;
}

export interface ProductFeature {
  label: string;
  value: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  productSlug: string;
  tier: string;
  price: number;
  quantity: number;
}

export interface BankDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  branch: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  pendingOrders: number;
  lowStockProducts: number;
  recentOrders: Array<{
    _id: string;
    orderNumber: string;
    total: number;
    status: OrderStatus;
    createdAt: string;
  }>;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
  }>;
}
