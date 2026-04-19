import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  images: string[];
  stock: number;
  sku: string;
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isBestSelling: boolean;
  rating: number;
  reviewCount: number;
  tags: string[];
  weight: number;
  material: string;
  careInstructions: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    shortDescription: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    category: {
      type: String,
      required: true,
    },
    sizes: [
      {
        type: String,
      },
    ],
    colors: [
      {
        name: { type: String, required: true },
        hex: { type: String, required: true },
      },
    ],
    images: [{ type: String }],
    stock: { type: Number, required: true, default: 0, min: 0 },
    sku: { type: String, required: true, unique: true },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSelling: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    tags: [{ type: String }],
    weight: { type: Number, default: 200 },
    material: { type: String, default: "100% Cotton" },
    careInstructions: { type: String, default: "Machine wash cold" },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ category: 1, price: 1 });
ProductSchema.index({ name: "text", tags: "text", description: "text" });
ProductSchema.index({ slug: 1 });
ProductSchema.index({ isFeatured: 1 });
ProductSchema.index({ isTrending: 1 });
ProductSchema.index({ createdAt: -1 });

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
