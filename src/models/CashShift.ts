import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICashTransactionDocument {
  id: string;
  shiftId: string;
  type: string;
  amount: number;
  reason: string;
  performedBy: string;
  referenceId?: string;
  createdAt: Date;
}

export interface ICashShiftDocument extends Document {
  shiftNumber: string;
  cashierId: mongoose.Types.ObjectId;
  cashierName: string;
  status: "OPEN" | "CLOSED";
  startTime: Date;
  endTime?: Date;
  startingFloat: number;
  denominations?: {
    hundreds?: number;
    fifties?: number;
    twenties?: number;
    tens?: number;
    fives?: number;
    ones?: number;
    coins?: number;
  };
  totalCashSales: number;
  totalCashRefunds: number;
  totalCashIn: number;
  totalCashOut: number;
  expectedCash: number;
  actualCash?: number;
  closingDenominations?: {
    hundreds?: number;
    fifties?: number;
    twenties?: number;
    tens?: number;
    fives?: number;
    ones?: number;
    coins?: number;
  };
  difference?: number;
  closingNotes?: string;
  transactions: ICashTransactionDocument[];
  createdAt: Date;
  updatedAt: Date;
}

const CashTransactionSchema = new Schema<ICashTransactionDocument>(
  {
    id: { type: String, required: true },
    shiftId: { type: String, required: true },
    type: {
      type: String,
      enum: ["OPENING_FLOAT", "SALE", "REFUND", "CASH_IN", "CASH_OUT", "CLOSING"],
      required: true,
    },
    amount: { type: Number, required: true },
    reason: { type: String, default: "" },
    performedBy: { type: String, required: true },
    referenceId: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const DenominationsSchema = new Schema(
  {
    hundreds: { type: Number, default: 0 },
    fifties: { type: Number, default: 0 },
    twenties: { type: Number, default: 0 },
    tens: { type: Number, default: 0 },
    fives: { type: Number, default: 0 },
    ones: { type: Number, default: 0 },
    coins: { type: Number, default: 0 },
  },
  { _id: false }
);

const CashShiftSchema = new Schema<ICashShiftDocument>(
  {
    shiftNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    cashierId: {
      type: Schema.Types.Mixed,
      required: true,
      index: true,
    },
    cashierName: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["OPEN", "CLOSED"],
      default: "OPEN",
      index: true,
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
    },
    startingFloat: {
      type: Number,
      required: true,
      default: 0,
    },
    denominations: DenominationsSchema,
    totalCashSales: {
      type: Number,
      default: 0,
    },
    totalCashRefunds: {
      type: Number,
      default: 0,
    },
    totalCashIn: {
      type: Number,
      default: 0,
    },
    totalCashOut: {
      type: Number,
      default: 0,
    },
    expectedCash: {
      type: Number,
      default: 0,
    },
    actualCash: {
      type: Number,
    },
    closingDenominations: DenominationsSchema,
    difference: {
      type: Number,
      default: 0,
    },
    closingNotes: {
      type: String,
      default: "",
    },
    transactions: [CashTransactionSchema],
  },
  {
    timestamps: true,
  }
);

export const CashShiftModel: Model<ICashShiftDocument> =
  mongoose.models.CashShift || mongoose.model<ICashShiftDocument>("CashShift", CashShiftSchema);
