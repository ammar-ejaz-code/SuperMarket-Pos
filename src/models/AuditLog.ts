import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAuditLogDocument extends Document {
  module: string;
  action: string;
  userId: string;
  userName: string;
  userRole: string;
  entityId?: string;
  entityType?: string;
  details: string;
  previousState?: any;
  newState?: any;
  ipAddress?: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLogDocument>(
  {
    module: {
      type: String,
      enum: [
        "AUTH",
        "POS",
        "INVENTORY",
        "PURCHASE",
        "RETURNS",
        "CASH",
        "EXPENSE",
        "CATALOG",
        "SYSTEM",
      ],
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userRole: {
      type: String,
      required: true,
    },
    entityId: {
      type: String,
    },
    entityType: {
      type: String,
    },
    details: {
      type: String,
      required: true,
    },
    previousState: {
      type: Schema.Types.Mixed,
    },
    newState: {
      type: Schema.Types.Mixed,
    },
    ipAddress: {
      type: String,
      default: "127.0.0.1",
    },
    severity: {
      type: String,
      enum: ["INFO", "WARNING", "CRITICAL"],
      default: "INFO",
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const AuditLogModel: Model<IAuditLogDocument> =
  mongoose.models.AuditLog || mongoose.model<IAuditLogDocument>("AuditLog", AuditLogSchema);
