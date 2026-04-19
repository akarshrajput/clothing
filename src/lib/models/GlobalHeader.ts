import mongoose, { Schema, Document, Model } from "mongoose";

export interface IGlobalHeader extends Document {
  text: string;
  isActive: boolean;
}

const GlobalHeaderSchema = new Schema<IGlobalHeader>(
  {
    text: { type: String, required: true },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const GlobalHeader: Model<IGlobalHeader> =
  mongoose.models.GlobalHeader || mongoose.model<IGlobalHeader>("GlobalHeader", GlobalHeaderSchema);

export default GlobalHeader;
