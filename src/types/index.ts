export type UserRole = "ADMIN" | "CASHIER" | "MANAGER";

export interface IUser {
  _id: string;
  username: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: string | Date;
}

export interface ICategory {
  _id: string;
  name: string;
  code: string;
  description?: string;
  taxRate: number; // e.g. 5 for 5%
  productCount?: number;
  createdAt?: string | Date;
}

export interface IProduct {
  _id: string;
  barcode: string;
  sku: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  supplierId?: string;
  supplierName?: string;
  costPrice: number;
  sellingPrice: number;
  taxRate: number; // in percentage e.g. 5
  stockQuantity: number;
  minStockAlert: number;
  unit: string; // 'pcs' | 'kg' | 'pack' | 'bottle'
  isActive: boolean;
  createdAt?: string | Date;
}

export interface ICartItem {
  product: IProduct;
  quantity: number;
  customPrice?: number;
  discountPercentage?: number;
  lineSubtotal: number;
  lineTax: number;
  lineTotal: number;
}

export interface IOrderItem {
  productId: string;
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

export type PaymentMethod = "CASH" | "CARD" | "SPLIT";
export type OrderStatus = "COMPLETED" | "REFUNDED" | "CANCELLED";

export interface IOrder {
  _id: string;
  orderNumber: string;
  cashierId: string;
  cashierName: string;
  customerName?: string;
  customerPhone?: string;
  items: IOrderItem[];
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  cashReceived: number;
  changeGiven: number;
  status: OrderStatus;
  createdAt: string | Date;
}

export interface ISessionUser {
  userId: string;
  username: string;
  name: string;
  role: UserRole;
}

// ================= PHASE 2 TYPES =================

export interface ISupplier {
  _id: string;
  name: string;
  code: string; // e.g. SUP-COCACOLA
  contactPerson: string;
  email: string;
  phone: string;
  address?: string;
  taxId?: string;
  paymentTerms?: string; // e.g. 'Net 30', 'Cash on Delivery'
  notes?: string;
  isActive: boolean;
  createdAt?: string | Date;
}

export type POStatus = "DRAFT" | "ORDERED" | "RECEIVED" | "CANCELLED";

export interface IPOItem {
  productId: string;
  barcode: string;
  name: string;
  costPrice: number;
  orderedQuantity: number;
  receivedQuantity: number;
  subtotal: number;
}

export interface IPurchaseOrder {
  _id: string;
  poNumber: string; // e.g. PO-20261014-001
  supplierId: string;
  supplierName: string;
  items: IPOItem[];
  totalAmount: number;
  status: POStatus;
  orderDate: string | Date;
  expectedDeliveryDate?: string | Date;
  receivedDate?: string | Date;
  notes?: string;
  createdById: string;
  createdByName: string;
  createdAt: string | Date;
}

export type MovementType =
  | "PURCHASE_RECEIPT"
  | "SALE"
  | "CUSTOMER_RETURN"
  | "DAMAGE_LOSS"
  | "RESTOCK_TRANSFER"
  | "MANUAL_ADJUSTMENT";

export interface IInventoryMovement {
  _id: string;
  productId: string;
  productName: string;
  barcode: string;
  type: MovementType;
  quantityChange: number; // e.g. +50 or -5
  previousStock: number;
  newStock: number;
  reason?: string;
  performedBy: string;
  referenceId?: string; // PO Number, Invoice Number, or Return Number
  createdAt: string | Date;
}

export interface IReturnItem {
  productId: string;
  barcode: string;
  name: string;
  unitPrice: number;
  quantityReturned: number;
  refundAmount: number;
  condition: "SELLABLE" | "DAMAGED";
  reason: string;
}

export interface IReturn {
  _id: string;
  returnNumber: string; // e.g. RET-20261014-001
  orderId?: string;
  orderNumber: string;
  items: IReturnItem[];
  totalRefund: number;
  refundMethod: "CASH" | "CARD" | "STORE_CREDIT";
  cashierId: string;
  cashierName: string;
  customerName?: string;
  notes?: string;
  createdAt: string | Date;
}

// ================= PHASE 3 TYPES =================

export type ShiftStatus = "OPEN" | "CLOSED";
export type CashTxType = "OPENING_FLOAT" | "SALE" | "REFUND" | "CASH_IN" | "CASH_OUT" | "CLOSING";

export interface ICashDenominations {
  hundreds?: number;
  fifties?: number;
  twenties?: number;
  tens?: number;
  fives?: number;
  ones?: number;
  coins?: number;
}

export interface ICashTransaction {
  id: string;
  shiftId: string;
  type: CashTxType;
  amount: number;
  reason: string;
  performedBy: string;
  referenceId?: string;
  createdAt: string | Date;
}

export interface ICashShift {
  _id: string;
  shiftNumber: string; // e.g. CS-20261015-001
  cashierId: string;
  cashierName: string;
  status: ShiftStatus;
  startTime: string | Date;
  endTime?: string | Date;
  startingFloat: number;
  denominations?: ICashDenominations;
  totalCashSales: number;
  totalCashRefunds: number;
  totalCashIn: number;
  totalCashOut: number;
  expectedCash: number;
  actualCash?: number;
  closingDenominations?: ICashDenominations;
  difference?: number; // actualCash - expectedCash (negative = short, positive = over)
  closingNotes?: string;
  transactions: ICashTransaction[];
  createdAt?: string | Date;
}

export type ExpenseCategory =
  | "UTILITIES"
  | "RENT"
  | "SUPPLIES"
  | "MAINTENANCE"
  | "SALARIES"
  | "MARKETING"
  | "PETTY_CASH"
  | "MISC";

export type ExpensePaymentMethod = "CASH" | "BANK_TRANSFER" | "CARD" | "OTHER";
export type ExpenseStatus = "PAID" | "PENDING" | "APPROVED";

export interface IExpense {
  _id: string;
  expenseNumber: string; // e.g. EXP-20261015-001
  category: ExpenseCategory;
  description: string;
  amount: number;
  paymentMethod: ExpensePaymentMethod;
  payee: string;
  referenceNumber?: string;
  expenseDate: string | Date;
  recordedById: string;
  recordedByName: string;
  status: ExpenseStatus;
  paidFromCashDrawer: boolean;
  notes?: string;
  createdAt: string | Date;
}

export type AuditModule =
  | "AUTH"
  | "POS"
  | "INVENTORY"
  | "PURCHASE"
  | "RETURNS"
  | "CASH"
  | "EXPENSE"
  | "CATALOG"
  | "SYSTEM";

export type AuditAction =
  | "LOGIN"
  | "LOGOUT"
  | "SALE_CREATED"
  | "SALE_REFUNDED"
  | "PRODUCT_CREATED"
  | "PRODUCT_UPDATED"
  | "PRODUCT_DELETED"
  | "STOCK_ADJUSTMENT"
  | "PO_CREATED"
  | "PO_RECEIVED"
  | "CASH_SHIFT_OPENED"
  | "CASH_SHIFT_CLOSED"
  | "CASH_IN"
  | "CASH_OUT"
  | "EXPENSE_CREATED"
  | "EXPENSE_DELETED"
  | "CATEGORY_UPDATED";

export type AuditSeverity = "INFO" | "WARNING" | "CRITICAL";

export interface IAuditLog {
  _id: string;
  module: AuditModule;
  action: AuditAction | string;
  userId: string;
  userName: string;
  userRole: UserRole;
  entityId?: string;
  entityType?: string;
  details: string;
  previousState?: Record<string, unknown>;
  newState?: Record<string, unknown>;
  ipAddress?: string;
  severity: AuditSeverity;
  createdAt: string | Date;
}

export type ReportPeriod = "TODAY" | "YESTERDAY" | "LAST_7_DAYS" | "THIS_MONTH" | "ALL_TIME" | "CUSTOM";

export interface ISalesReportSummary {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  cashTotal: number;
  cardTotal: number;
  splitTotal: number;
  discountTotal: number;
  taxTotal: number;
  refundTotal: number;
  netSales: number;
}

export interface IProfitReportSummary {
  grossSales: number;
  costOfGoodsSold: number;
  grossProfit: number;
  grossMarginPercentage: number;
  totalExpenses: number;
  netProfit: number;
  netMarginPercentage: number;
}

