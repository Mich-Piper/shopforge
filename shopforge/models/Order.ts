// models/Order.ts
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IOrderItem {
  product: Types.ObjectId;
  name: string;
  sku: string;
  price: number;      // in kobo at time of order
  quantity: number;
  imageUrl: string;
}

export interface IOrder extends Document {
  customer: Types.ObjectId;
  items: IOrderItem[];
  subtotal: number;    // kobo
  shipping: number;    // kobo
  total: number;       // kobo
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  reference: string;
  paystackData?: {
    id: number;
    channel: string;
    currency: string;
  };
  shippingAddress: {
    name: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    phone: string;
  };
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  product:  { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     { type: String, required: true },
  sku:      { type: String, required: true },
  price:    { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  imageUrl: { type: String },
});

const OrderSchema = new Schema<IOrder>(
  {
    customer:  { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items:     [OrderItemSchema],
    subtotal:  { type: Number, required: true },
    shipping:  { type: Number, required: true, default: 0 },
    total:     { type: Number, required: true },
    status:    {
      type: String,
      enum: ['pending','paid','processing','shipped','delivered','cancelled','refunded'],
      default: 'pending',
      index: true,
    },
    reference:    { type: String, required: true, unique: true },
    paystackData: { type: Schema.Types.Mixed },
    shippingAddress: {
      name:  { type: String, required: true },
      line1: { type: String, required: true },
      line2: { type: String },
      city:  { type: String, required: true },
      state: { type: String, required: true },
      phone: { type: String, required: true },
    },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.models.Order ||
  mongoose.model<IOrder>('Order', OrderSchema);
