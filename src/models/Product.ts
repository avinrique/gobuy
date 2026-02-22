import mongoose, { Schema, Document } from 'mongoose';

export interface IPricingTier {
  duration: string;
  price: number;
  originalPrice?: number;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  category: string;
  platform: string;
  deliveryType: 'shared_credentials' | 'gift_code' | 'both';
  image: string;
  features: { label: string; value: string }[];
  pricingTiers: IPricingTier[];
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const PricingTierSchema = new Schema<IPricingTier>(
  {
    duration: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
  },
  { _id: true }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    shortDescription: { type: String, required: true },
    category: { type: String, required: true },
    platform: { type: String, required: true },
    deliveryType: {
      type: String,
      enum: ['shared_credentials', 'gift_code', 'both'],
      default: 'shared_credentials',
    },
    image: { type: String, required: true },
    features: [{ label: String, value: String }],
    pricingTiers: [PricingTierSchema],
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProductSchema.index({ platform: 1, isActive: 1 });
ProductSchema.index({ isFeatured: 1, isActive: 1 });

export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
