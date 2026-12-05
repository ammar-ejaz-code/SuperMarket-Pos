import mongoose, { Schema, Document, Model } from "mongoose";
import { POStatus } from "@/types";

export interface IPOItemDocument {
  productId: mongoose.Types.ObjectId;
  barcode: string;
  name: string;
  costPrice: number;
  orderedQuantity: number;
  receivedQuantity: number;
  subtotal: number;
}

export interface IPurchaseOrderDocument extends Document {
  poNumber: string;
  supplierId: mongoose.Types.ObjectId;
  supplierName: string;
  items: IPOItemDocument[];
  totalAmount: number;
  status: POStatus;
  orderDate: Date;
  expectedDeliveryDate?: Date;
  receivedDate?: Date;
  notes?: string;
  createdById: mongoose.Types.ObjectId;
  createdByName: string;
  createdAt: Date;
  updatedAt: Date;
}

const POItemSchema = new Schema<IPOItemDocument>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    barcode: { type: String, required: true },
    name: { type: String, required: true },
    costPrice: { type: Number, required: true },
    orderedQuantity: { type: Number, required: true },
    receivedQuantity: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
  },
  { _id: false }
);

const PurchaseOrderSchema = new Schema<IPurchaseOrderDocument>(
  {
    poNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },
    supplierName: {
      type: String,
      required: true,
    },
    items: [POItemSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["DRAFT", "ORDERED", "RECEIVED", "CANCELLED"],
      default: "DRAFT",
    },
    orderDate: {
      type: Date,
      default: Date.now,
    },
    expectedDeliveryDate: {
      type: Date,
    },
    receivedDate: {
      type: Date,
    },
    notes: {
      type: String,
      default: "",
    },
    createdById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdByName: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const PurchaseOrderModel: Model<IPurchaseOrderDocument> =
  mongoose.models.PurchaseOrder ||
  mongoose.model<IPurchaseOrderDocument>("PurchaseOrder", PurchaseOrderSchema);
