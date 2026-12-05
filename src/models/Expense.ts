import mongoose, { Schema, Document, Model } from "mongoose";

export interface IExpenseDocument extends Document {
  expenseNumber: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod: string;
  payee: string;
  referenceNumber?: string;
  expenseDate: Date;
  recordedById: mongoose.Types.ObjectId;
  recordedByName: string;
  status: "PAID" | "PENDING" | "APPROVED";
  paidFromCashDrawer: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpenseDocument>(
  {
    expenseNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    category: {
      type: String,
      enum: [
        "UTILITIES",
        "RENT",
        "SUPPLIES",
        "MAINTENANCE",
        "SALARIES",
        "MARKETING",
        "PETTY_CASH",
        "MISC",
      ],
      default: "MISC",
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ["CASH", "BANK_TRANSFER", "CARD", "OTHER"],
      default: "CASH",
    },
    payee: {
      type: String,
      required: true,
    },
    referenceNumber: {
      type: String,
      default: "",
    },
    expenseDate: {
      type: Date,
      default: Date.now,
    },
    recordedById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recordedByName: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["PAID", "PENDING", "APPROVED"],
      default: "PAID",
    },
    paidFromCashDrawer: {
      type: Boolean,
      default: false,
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

export const ExpenseModel: Model<IExpenseDocument> =
  mongoose.models.Expense || mongoose.model<IExpenseDocument>("Expense", ExpenseSchema);
