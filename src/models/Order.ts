import mongoose, { Schema, Document, Model } from "mongoose";
import { OrderStatus, PaymentMethod } from "@/types";

export interface IOrderItemDocument {
  productId: mongoose.Types.ObjectId;
  barcode: string;
  name: string;
  unitPrice: number;
  quantity: number;
  taxRate: number;
  discountPercentage: number;
  subtotal: number;
  taxAmount: number;
  total: number;
}

export interface IOrderDocument extends Document {
  orderNumber: string;
  cashierId: mongoose.Types.ObjectId;
  cashierName: string;
  customerName?: string;
  customerPhone?: string;
  items: IOrderItemDocument[];
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  cashReceived: number;
  changeGiven: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItemDocument>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    barcode: { type: String, required: true },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true },
    taxRate: { type: Number, default: 0 },
    discountPercentage: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    total: { type: Number, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrderDocument>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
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
      default: "Walk-in Customer",
    },
    customerPhone: {
      type: String,
      default: "",
    },
    items: [OrderItemSchema],
    subtotal: {
      type: Number,
      required: true,
    },
    taxTotal: {
      type: Number,
      required: true,
      default: 0,
    },
    discountTotal: {
      type: Number,
      required: true,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ["CASH", "CARD", "SPLIT"],
      default: "CASH",
    },
    cashReceived: {
      type: Number,
      default: 0,
    },
    changeGiven: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["COMPLETED", "REFUNDED", "CANCELLED"],
      default: "COMPLETED",
    },
  },
  {
    timestamps: true,
  }
);

export const OrderModel: Model<IOrderDocument> =
  mongoose.models.Order || mongoose.model<IOrderDocument>("Order", OrderSchema);
