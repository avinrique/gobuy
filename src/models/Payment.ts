import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
  orderId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  method: 'esewa' | 'khalti' | 'bank_transfer';
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'verified';
  amount: number;
  transactionId: string;
  gatewayResponse?: Record<string, unknown>;
  screenshotUrl?: string;
  verifiedBy?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    method: {
      type: String,
      enum: ['esewa', 'khalti', 'bank_transfer'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded', 'verified'],
      default: 'pending',
    },
    amount: { type: Number, required: true },
    transactionId: { type: String, required: true, unique: true },
    gatewayResponse: { type: Schema.Types.Mixed },
    screenshotUrl: { type: String },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
  },
  { timestamps: true }
);

PaymentSchema.index({ transactionId: 1 }, { unique: true });
PaymentSchema.index({ orderId: 1 });
PaymentSchema.index({ status: 1, method: 1 });

export default mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);
