import mongoose, { Schema, Document } from 'mongoose';

export interface IStock extends Document {
  productId: mongoose.Types.ObjectId;
  tierId: string;
  type: 'shared_credentials' | 'gift_code';
  encryptedData: string;
  iv: string;
  status: 'available' | 'assigned' | 'expired';
  orderId?: mongoose.Types.ObjectId;
  assignedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const StockSchema = new Schema<IStock>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    tierId: { type: String, required: true },
    type: {
      type: String,
      enum: ['shared_credentials', 'gift_code'],
      required: true,
    },
    encryptedData: { type: String, required: true },
    iv: { type: String, required: true },
    status: {
      type: String,
      enum: ['available', 'assigned', 'expired'],
      default: 'available',
    },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    assignedAt: { type: Date },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

StockSchema.index({ productId: 1, tierId: 1, status: 1 });
StockSchema.index({ orderId: 1 });

export default mongoose.models.Stock || mongoose.model<IStock>('Stock', StockSchema);
