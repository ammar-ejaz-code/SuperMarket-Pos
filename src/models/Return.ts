import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReturnItemDocument {
  productId: mongoose.Types.ObjectId | string;
  barcode: string;
  name: string;
  unitPrice: number;
  quantityReturned: number;
  refundAmount: number;
  condition: "SELLABLE" | "DAMAGED";
  reason: string;
}

export interface IReturnDocument extends Document {
  returnNumber: string;
  orderId?: mongoose.Types.ObjectId | string;
  orderNumber: string;
  items: IReturnItemDocument[];
  totalRefund: number;
  refundMethod: "CASH" | "CARD" | "STORE_CREDIT";
  cashierId: mongoose.Types.ObjectId | string;
  cashierName: string;
  customerName?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReturnItemSchema = new Schema<IReturnItemDocument>(
  {
    productId: { type: Schema.Types.Mixed, required: true },
    barcode: { type: String, default: "N/A" },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    quantityReturned: { type: Number, required: true },
    refundAmount: { type: Number, required: true },
    condition: { type: String, enum: ["SELLABLE", "DAMAGED"], default: "SELLABLE" },
    reason: { type: String, default: "Customer Return" },
  },
  { _id: false }
);

const ReturnSchema = new Schema<IReturnDocument>(
  {
    returnNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    orderId: {
      type: Schema.Types.Mixed,
    },
    orderNumber: {
      type: String,
      required: true,
      index: true,
    },
    items: [ReturnItemSchema],
    totalRefund: {
      type: Number,
      required: true,
    },
    refundMethod: {
      type: String,
      enum: ["CASH", "CARD", "STORE_CREDIT"],
      default: "CASH",
    },
    cashierId: {
      type: Schema.Types.Mixed,
      required: true,
    },
    cashierName: {
      type: String,
      required: true,
    },
    customerName: {
      type: String,
      default: "Customer",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Delete cached model in Next.js hot reload to ensure updated schema is applied
if (mongoose.models && mongoose.models.Return) {
  delete mongoose.models.Return;
}

export const ReturnModel: Model<IReturnDocument> =
  mongoose.models.Return || mongoose.model<IReturnDocument>("Return", ReturnSchema);
