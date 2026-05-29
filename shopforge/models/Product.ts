// models/Product.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name:         string;
  slug:         string;
  description:  string;
  price:        number;       // kobo
  comparePrice?: number;
  category:     string;
  images:       string[];     // Cloudinary URLs
  stock:        number;
  sku:          string;
  tags:         string[];
  isActive:     boolean;
  createdAt:    Date;
  updatedAt:    Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name:         { type: String, required: true, trim: true },
    slug:         { type: String, required: true, unique: true, lowercase: true },
    description:  { type: String, required: true },
    price:        { type: Number, required: true, min: 0 },
    comparePrice: { type: Number, min: 0 },
    category:     { type: String, required: true, index: true },
    images:       [{ type: String }],
    stock:        { type: Number, required: true, min: 0, default: 0 },
    sku:          { type: String, required: true, unique: true },
    tags:         [{ type: String }],
    isActive:     { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Full-text search
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' });

export default mongoose.models.Product ||
  mongoose.model<IProduct>('Product', ProductSchema);
