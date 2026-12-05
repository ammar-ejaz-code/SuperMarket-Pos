import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISupplierDocument extends Document {
  name: string;
  code: string;
  contactPerson: string;
  email: string;
  phone: string;
  address?: string;
  taxId?: string;
  paymentTerms?: string;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SupplierSchema = new Schema<ISupplierDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    contactPerson: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      default: "",
    },
    taxId: {
      type: String,
      default: "",
    },
    paymentTerms: {
      type: String,
      default: "Net 30",
    },
    notes: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const SupplierModel: Model<ISupplierDocument> =
  mongoose.models.Supplier || mongoose.model<ISupplierDocument>("Supplier", SupplierSchema);
