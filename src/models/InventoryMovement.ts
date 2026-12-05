import mongoose, { Schema, Document, Model } from "mongoose";
import { MovementType } from "@/types";

export interface IInventoryMovementDocument extends Document {
  productId: mongoose.Types.ObjectId;
  productName: string;
  barcode: string;
  type: MovementType;
  quantityChange: number;
  previousStock: number;
  newStock: number;
  reason?: string;
  performedBy: string;
  referenceId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InventoryMovementSchema = new Schema<IInventoryMovementDocument>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: true,
    },
    barcode: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "PURCHASE_RECEIPT",
        "SALE",
        "CUSTOMER_RETURN",
        "DAMAGE_LOSS",
        "RESTOCK_TRANSFER",
        "MANUAL_ADJUSTMENT",
      ],
      required: true,
      index: true,
    },
    quantityChange: {
      type: Number,
      required: true,
    },
    previousStock: {
      type: Number,
      required: true,
    },
    newStock: {
      type: Number,
      required: true,
    },
    reason: {
      type: String,
      default: "",
    },
    performedBy: {
      type: String,
      required: true,
    },
    referenceId: {
      type: String,
      default: "",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const InventoryMovementModel: Model<IInventoryMovementDocument> =
  mongoose.models.InventoryMovement ||
  mongoose.model<IInventoryMovementDocument>("InventoryMovement", InventoryMovementSchema);
