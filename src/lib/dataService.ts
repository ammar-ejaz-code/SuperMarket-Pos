import { connectToDatabase, isMongoConnected } from "@/lib/db";
import { UserModel } from "@/models/User";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";
import { OrderModel } from "@/models/Order";
import { SupplierModel } from "@/models/Supplier";
import { PurchaseOrderModel } from "@/models/PurchaseOrder";
import { InventoryMovementModel } from "@/models/InventoryMovement";
import { ReturnModel } from "@/models/Return";
import { CashShiftModel } from "@/models/CashShift";
import { ExpenseModel } from "@/models/Expense";
import { AuditLogModel } from "@/models/AuditLog";
import { hashPassword } from "@/lib/auth";
import {
  ICategory,
  IOrder,
  IProduct,
  IUser,
  UserRole,
  ISupplier,
  IPurchaseOrder,
  IInventoryMovement,
  IReturn,
  IReturnItem,
  POStatus,
  MovementType,
  ICashShift,
  ICashTransaction,
  ICashDenominations,
  IExpense,
  IAuditLog,
  ShiftStatus,
  CashTxType,
  ExpenseCategory,
  ExpensePaymentMethod,
  ExpenseStatus,
  AuditModule,
  AuditAction,
  AuditSeverity,
  ReportPeriod,
  ISalesReportSummary,
  IProfitReportSummary,
} from "@/types";


// ================= INITIAL DATA & IN-MEMORY STORE =================

const MEMORY_SUPPLIERS: ISupplier[] = [
  {
    _id: "sup_1",
    name: "Coca-Cola Bottling Beverages",
    code: "SUP-COCACOLA",
    contactPerson: "David Miller",
    email: "orders@coca-cola-dist.com",
    phone: "+1 (555) 302-9911",
    address: "700 Beverage Way, Atlanta, GA",
    taxId: "TAX-CC-9988",
    paymentTerms: "Net 30",
    notes: "Main distributor for carbonated drinks and juices",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "sup_2",
    name: "Golden Crust Artisan Bakery",
    code: "SUP-BAKERY",
    contactPerson: "Elena Rostova",
    email: "delivery@goldencrustbakery.com",
    phone: "+1 (555) 481-2299",
    address: "12 Flour Mill Rd, Chicago, IL",
    taxId: "TAX-GC-4411",
    paymentTerms: "Weekly",
    notes: "Daily fresh breads, buns, and confectionery",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "sup_3",
    name: "Valley Meadow Dairy Co.",
    code: "SUP-DAIRY",
    contactPerson: "Mark Henderson",
    email: "supply@valleymeadow.com",
    phone: "+1 (555) 773-1029",
    address: "88 Pasture Lane, Madison, WI",
    taxId: "TAX-VM-3320",
    paymentTerms: "Net 15",
    notes: "Fresh milk, cheeses, cream, and farm eggs",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "sup_4",
    name: "Orchard Harvest Produce Direct",
    code: "SUP-PRODUCE",
    contactPerson: "Carlos Gutierrez",
    email: "sales@orchardharvest.com",
    phone: "+1 (555) 612-4488",
    address: "105 Farm Rd, Fresno, CA",
    taxId: "TAX-OH-8822",
    paymentTerms: "Cash on Delivery",
    notes: "Organic seasonal fruits and crisp vegetables",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

const MEMORY_CATEGORIES: ICategory[] = [
  {
    _id: "cat_1",
    name: "Beverages & Drinks",
    code: "BEV",
    description: "Soft drinks, mineral water, juices, and tea",
    taxRate: 5,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "cat_2",
    name: "Bakery & Breads",
    code: "BAK",
    description: "Fresh bread, buns, croissants, and cakes",
    taxRate: 0,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "cat_3",
    name: "Dairy & Eggs",
    code: "DAI",
    description: "Fresh milk, cheese, butter, yogurt, and eggs",
    taxRate: 5,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "cat_4",
    name: "Snacks & Confectionery",
    code: "SNK",
    description: "Potato chips, biscuits, chocolates, and cookies",
    taxRate: 10,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "cat_5",
    name: "Fresh Produce",
    code: "PRO",
    description: "Fresh vegetables and seasonal fruits",
    taxRate: 0,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "cat_6",
    name: "Personal Care & Household",
    code: "HOU",
    description: "Soaps, detergents, tissues, and sanitizers",
    taxRate: 12,
    createdAt: new Date().toISOString(),
  },
];

const MEMORY_PRODUCTS: IProduct[] = [
  {
    _id: "prod_1",
    barcode: "890103000001",
    sku: "BEV-COKE-500",
    name: "Coca-Cola Classic 500ml",
    categoryId: "cat_1",
    categoryName: "Beverages & Drinks",
    supplierId: "sup_1",
    supplierName: "Coca-Cola Bottling Beverages",
    costPrice: 1.2,
    sellingPrice: 1.99,
    taxRate: 5,
    stockQuantity: 120,
    minStockAlert: 15,
    unit: "bottle",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "prod_2",
    barcode: "890103000002",
    sku: "BEV-WATER-1L",
    name: "Pure Natural Spring Water 1L",
    categoryId: "cat_1",
    categoryName: "Beverages & Drinks",
    supplierId: "sup_1",
    supplierName: "Coca-Cola Bottling Beverages",
    costPrice: 0.45,
    sellingPrice: 0.99,
    taxRate: 5,
    stockQuantity: 240,
    minStockAlert: 30,
    unit: "bottle",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "prod_3",
    barcode: "890103000003",
    sku: "BAK-WHEAT-BREAD",
    name: "Whole Wheat Artisanal Bread 400g",
    categoryId: "cat_2",
    categoryName: "Bakery & Breads",
    supplierId: "sup_2",
    supplierName: "Golden Crust Artisan Bakery",
    costPrice: 1.5,
    sellingPrice: 2.75,
    taxRate: 0,
    stockQuantity: 45,
    minStockAlert: 10,
    unit: "pack",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "prod_4",
    barcode: "890103000004",
    sku: "DAI-MILK-FULL-1L",
    name: "Fresh Whole Milk 1L",
    categoryId: "cat_3",
    categoryName: "Dairy & Eggs",
    supplierId: "sup_3",
    supplierName: "Valley Meadow Dairy Co.",
    costPrice: 1.8,
    sellingPrice: 2.49,
    taxRate: 5,
    stockQuantity: 80,
    minStockAlert: 20,
    unit: "bottle",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "prod_5",
    barcode: "890103000005",
    sku: "DAI-EGGS-12PK",
    name: "Farm Fresh Grade-A Eggs 12 Pack",
    categoryId: "cat_3",
    categoryName: "Dairy & Eggs",
    supplierId: "sup_3",
    supplierName: "Valley Meadow Dairy Co.",
    costPrice: 2.2,
    sellingPrice: 3.49,
    taxRate: 5,
    stockQuantity: 60,
    minStockAlert: 12,
    unit: "pack",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "prod_6",
    barcode: "890103000006",
    sku: "SNK-LAYS-CHIPS",
    name: "Classic Salted Potato Chips 150g",
    categoryId: "cat_4",
    categoryName: "Snacks & Confectionery",
    supplierId: "sup_1",
    supplierName: "Coca-Cola Bottling Beverages",
    costPrice: 1.1,
    sellingPrice: 1.85,
    taxRate: 10,
    stockQuantity: 110,
    minStockAlert: 15,
    unit: "pack",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "prod_7",
    barcode: "890103000007",
    sku: "PRO-BANANA-KG",
    name: "Organic Cavendish Bananas",
    categoryId: "cat_5",
    categoryName: "Fresh Produce",
    supplierId: "sup_4",
    supplierName: "Orchard Harvest Produce Direct",
    costPrice: 0.9,
    sellingPrice: 1.49,
    taxRate: 0,
    stockQuantity: 75,
    minStockAlert: 10,
    unit: "kg",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "prod_8",
    barcode: "890103000008",
    sku: "PRO-APPLE-FUJI",
    name: "Crisp Fuji Apples 1kg",
    categoryId: "cat_5",
    categoryName: "Fresh Produce",
    supplierId: "sup_4",
    supplierName: "Orchard Harvest Produce Direct",
    costPrice: 1.8,
    sellingPrice: 2.99,
    taxRate: 0,
    stockQuantity: 50,
    minStockAlert: 15,
    unit: "kg",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "prod_9",
    barcode: "890103000009",
    sku: "HOU-HAND-SOAP",
    name: "Antibacterial Liquid Hand Wash 300ml",
    categoryId: "cat_6",
    categoryName: "Personal Care & Household",
    costPrice: 1.6,
    sellingPrice: 2.99,
    taxRate: 12,
    stockQuantity: 65,
    minStockAlert: 10,
    unit: "bottle",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "prod_10",
    barcode: "890103000010",
    sku: "SNK-DARK-CHOC",
    name: "Swiss Dark Chocolate 70% 100g",
    categoryId: "cat_4",
    categoryName: "Snacks & Confectionery",
    costPrice: 1.9,
    sellingPrice: 3.25,
    taxRate: 10,
    stockQuantity: 90,
    minStockAlert: 15,
    unit: "pcs",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

interface MemoryUser extends IUser {
  passwordHash: string;
}

let MEMORY_USERS: MemoryUser[] = [];
const MEMORY_ORDERS: IOrder[] = [];
const MEMORY_PURCHASE_ORDERS: IPurchaseOrder[] = [];
const MEMORY_MOVEMENTS: IInventoryMovement[] = [];
const MEMORY_RETURNS: IReturn[] = [];
const MEMORY_CASH_SHIFTS: ICashShift[] = [];
const MEMORY_EXPENSES: IExpense[] = [];
const MEMORY_AUDIT_LOGS: IAuditLog[] = [];

let memoryInitialized = false;

async function initMemoryUsers() {
  if (memoryInitialized) return;
  const adminHash = await hashPassword("admin123");
  const cashierHash = await hashPassword("cashier123");
  const managerHash = await hashPassword("manager123");

  MEMORY_USERS = [
    {
      _id: "user_admin",
      username: "admin",
      name: "Store Administrator",
      role: "ADMIN",
      isActive: true,
      passwordHash: adminHash,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "user_cashier",
      username: "cashier",
      name: "Sarah (Lead Cashier)",
      role: "CASHIER",
      isActive: true,
      passwordHash: cashierHash,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "user_manager",
      username: "manager",
      name: "Marcus (Inventory Manager)",
      role: "MANAGER",
      isActive: true,
      passwordHash: managerHash,
      createdAt: new Date().toISOString(),
    },
  ];

  // Seed sample initial Purchase Order in memory
  MEMORY_PURCHASE_ORDERS.push({
    _id: "po_sample_1",
    poNumber: "PO-20261014-001",
    supplierId: "sup_1",
    supplierName: "Coca-Cola Bottling Beverages",
    items: [
      {
        productId: "prod_1",
        barcode: "890103000001",
        name: "Coca-Cola Classic 500ml",
        costPrice: 1.2,
        orderedQuantity: 100,
        receivedQuantity: 100,
        subtotal: 120.0,
      },
    ],
    totalAmount: 120.0,
    status: "RECEIVED",
    orderDate: new Date().toISOString(),
    receivedDate: new Date().toISOString(),
    notes: "Initial inventory batch delivery",
    createdById: "user_admin",
    createdByName: "Store Administrator",
    createdAt: new Date().toISOString(),
  });

  // Sample movement
  MEMORY_MOVEMENTS.push({
    _id: "mov_init_1",
    productId: "prod_1",
    productName: "Coca-Cola Classic 500ml",
    barcode: "890103000001",
    type: "PURCHASE_RECEIPT",
    quantityChange: 100,
    previousStock: 20,
    newStock: 120,
    reason: "Received via PO-20261014-001",
    performedBy: "Store Administrator",
    referenceId: "PO-20261014-001",
    createdAt: new Date().toISOString(),
  });

  // ================= PHASE 3 INITIAL SEED DATA =================

  // 1. Initial Cash Drawer Shifts
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  MEMORY_CASH_SHIFTS.push({
    _id: "cs_sample_yesterday",
    shiftNumber: "CS-20261014-001",
    cashierId: "user_cashier",
    cashierName: "Sarah (Lead Cashier)",
    status: "CLOSED",
    startTime: new Date(yesterday.setHours(8, 0, 0, 0)).toISOString(),
    endTime: new Date(yesterday.setHours(17, 0, 0, 0)).toISOString(),
    startingFloat: 150.0,
    denominations: { hundreds: 0, fifties: 1, twenties: 3, tens: 3, fives: 2, ones: 0, coins: 0 },
    totalCashSales: 485.5,
    totalCashRefunds: 25.0,
    totalCashIn: 50.0,
    totalCashOut: 120.0,
    expectedCash: 540.5,
    actualCash: 540.5,
    closingDenominations: { hundreds: 2, fifties: 4, twenties: 5, tens: 3, fives: 1, ones: 5, coins: 5.5 },
    difference: 0.0,
    closingNotes: "Balanced drawer, evening shift handover completed.",
    transactions: [
      {
        id: "tx_init_1",
        shiftId: "cs_sample_yesterday",
        type: "OPENING_FLOAT",
        amount: 150.0,
        reason: "Shift opening float",
        performedBy: "Sarah (Lead Cashier)",
        createdAt: new Date(yesterday.setHours(8, 0, 0, 0)).toISOString(),
      },
      {
        id: "tx_init_2",
        shiftId: "cs_sample_yesterday",
        type: "CASH_IN",
        amount: 50.0,
        reason: "Coin roll & small change replenishment",
        performedBy: "Marcus (Inventory Manager)",
        createdAt: new Date(yesterday.setHours(11, 30, 0, 0)).toISOString(),
      },
      {
        id: "tx_init_3",
        shiftId: "cs_sample_yesterday",
        type: "CASH_OUT",
        amount: 120.0,
        reason: "Midday safe drop",
        performedBy: "Sarah (Lead Cashier)",
        createdAt: new Date(yesterday.setHours(14, 0, 0, 0)).toISOString(),
      },
    ],
    createdAt: new Date(yesterday.setHours(8, 0, 0, 0)).toISOString(),
  });

  const todayMorning = new Date();
  todayMorning.setHours(8, 30, 0, 0);
  MEMORY_CASH_SHIFTS.push({
    _id: "cs_active_today",
    shiftNumber: "CS-20261015-001",
    cashierId: "user_cashier",
    cashierName: "Sarah (Lead Cashier)",
    status: "OPEN",
    startTime: todayMorning.toISOString(),
    startingFloat: 200.0,
    denominations: { hundreds: 0, fifties: 2, twenties: 3, tens: 3, fives: 2, ones: 0, coins: 0 },
    totalCashSales: 165.40,
    totalCashRefunds: 0.0,
    totalCashIn: 0.0,
    totalCashOut: 45.0,
    expectedCash: 320.40,
    transactions: [
      {
        id: "tx_act_1",
        shiftId: "cs_active_today",
        type: "OPENING_FLOAT",
        amount: 200.0,
        reason: "Morning shift opening float",
        performedBy: "Sarah (Lead Cashier)",
        createdAt: todayMorning.toISOString(),
      },
      {
        id: "tx_act_2",
        shiftId: "cs_active_today",
        type: "SALE",
        amount: 165.40,
        reason: "Cash billing transactions",
        performedBy: "Sarah (Lead Cashier)",
        referenceId: "INV-20261015-001",
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: "tx_act_3",
        shiftId: "cs_active_today",
        type: "CASH_OUT",
        amount: 45.0,
        reason: "Petty cash: Cleaning supplies purchase",
        performedBy: "Sarah (Lead Cashier)",
        referenceId: "EXP-20261015-002",
        createdAt: new Date(Date.now() - 1800000).toISOString(),
      },
    ],
    createdAt: todayMorning.toISOString(),
  });

  // 2. Initial Operating Expenses
  MEMORY_EXPENSES.push(
    {
      _id: "exp_1",
      expenseNumber: "EXP-20261014-001",
      category: "UTILITIES",
      description: "Store electricity & cooling bill for September",
      amount: 420.0,
      paymentMethod: "BANK_TRANSFER",
      payee: "Metro Power & Light Authority",
      referenceNumber: "INV-PWR-9921",
      expenseDate: new Date(Date.now() - 86400000).toISOString(),
      recordedById: "user_admin",
      recordedByName: "Store Administrator",
      status: "PAID",
      paidFromCashDrawer: false,
      notes: "Monthly direct debit billing",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      _id: "exp_2",
      expenseNumber: "EXP-20261014-002",
      category: "SUPPLIES",
      description: "Biodegradable grocery checkout carrier bags (5,000 count)",
      amount: 110.0,
      paymentMethod: "CASH",
      payee: "EcoPack Supplies Inc.",
      referenceNumber: "RCP-ECO-551",
      expenseDate: new Date(Date.now() - 86400000).toISOString(),
      recordedById: "user_manager",
      recordedByName: "Marcus (Inventory Manager)",
      status: "PAID",
      paidFromCashDrawer: false,
      notes: "Front-desk supplies restock",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      _id: "exp_3",
      expenseNumber: "EXP-20261015-001",
      category: "MAINTENANCE",
      description: "Walk-in freezer temperature sensor calibration & refrigerant top-up",
      amount: 185.0,
      paymentMethod: "BANK_TRANSFER",
      payee: "CoolTech Commercial Refrigeration",
      referenceNumber: "WO-COOL-1029",
      expenseDate: new Date().toISOString(),
      recordedById: "user_manager",
      recordedByName: "Marcus (Inventory Manager)",
      status: "PAID",
      paidFromCashDrawer: false,
      notes: "Quarterly preventative maintenance",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "exp_4",
      expenseNumber: "EXP-20261015-002",
      category: "PETTY_CASH",
      description: "Store cleaning detergents, mop heads & sanitizer refill",
      amount: 45.0,
      paymentMethod: "CASH",
      payee: "Corner Hardware & Janitorial",
      referenceNumber: "RCP-CHW-8812",
      expenseDate: new Date().toISOString(),
      recordedById: "user_cashier",
      recordedByName: "Sarah (Lead Cashier)",
      status: "PAID",
      paidFromCashDrawer: true,
      notes: "Paid directly from cash drawer drawer #1",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "exp_5",
      expenseNumber: "EXP-20261015-003",
      category: "MARKETING",
      description: "Weekend Super Discount promotional flyers printing (2,000 copies)",
      amount: 85.0,
      paymentMethod: "CARD",
      payee: "FastPrint Media Studio",
      referenceNumber: "FP-FLYER-409",
      expenseDate: new Date().toISOString(),
      recordedById: "user_admin",
      recordedByName: "Store Administrator",
      status: "PAID",
      paidFromCashDrawer: false,
      notes: "Promotional flyer distribution",
      createdAt: new Date().toISOString(),
    }
  );

  // 3. Initial Audit Logs
  MEMORY_AUDIT_LOGS.push(
    {
      _id: "audit_1",
      module: "SYSTEM",
      action: "SYSTEM_INITIALIZE",
      userId: "user_admin",
      userName: "Store Administrator",
      userRole: "ADMIN",
      details: "SuperMarket POS engine initialized with dual-mode storage.",
      severity: "INFO",
      ipAddress: "127.0.0.1",
      createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    },
    {
      _id: "audit_2",
      module: "PURCHASE",
      action: "PO_RECEIVED",
      userId: "user_admin",
      userName: "Store Administrator",
      userRole: "ADMIN",
      entityId: "PO-20261014-001",
      entityType: "PurchaseOrder",
      details: "Received shipment of 100x Coca-Cola Classic 500ml from Coca-Cola Bottling Beverages.",
      severity: "INFO",
      ipAddress: "127.0.0.1",
      createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    },
    {
      _id: "audit_3",
      module: "CASH",
      action: "CASH_SHIFT_OPENED",
      userId: "user_cashier",
      userName: "Sarah (Lead Cashier)",
      userRole: "CASHIER",
      entityId: "CS-20261015-001",
      entityType: "CashShift",
      details: "Cash drawer shift opened with starting float Rs. 200.00.",
      severity: "INFO",
      ipAddress: "127.0.0.1",
      createdAt: todayMorning.toISOString(),
    },
    {
      _id: "audit_4",
      module: "EXPENSE",
      action: "EXPENSE_CREATED",
      userId: "user_cashier",
      userName: "Sarah (Lead Cashier)",
      userRole: "CASHIER",
      entityId: "EXP-20261015-002",
      entityType: "Expense",
      details: "Created petty cash expense Rs. 45.00 for cleaning supplies (Deducted from active drawer).",
      severity: "WARNING",
      ipAddress: "127.0.0.1",
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    }
  );

  memoryInitialized = true;
}

// Auto-seed into MongoDB if connected
let mongoSeeded = false;
async function seedMongoIfEmpty() {
  if (mongoSeeded || !isMongoConnected()) return;
  mongoSeeded = true;
  try {
    await initMemoryUsers();

    // 1. Seed Users
    for (const u of MEMORY_USERS) {
      await UserModel.updateOne(
        { username: u.username },
        {
          $setOnInsert: {
            passwordHash: u.passwordHash,
            name: u.name,
            role: u.role,
            isActive: u.isActive,
          },
        },
        { upsert: true }
      );
    }

    // 2. Seed Suppliers
    for (const s of MEMORY_SUPPLIERS) {
      await SupplierModel.updateOne(
        { code: s.code },
        {
          $setOnInsert: {
            name: s.name,
            code: s.code,
            contactPerson: s.contactPerson,
            email: s.email,
            phone: s.phone,
            address: s.address,
            taxId: s.taxId,
            paymentTerms: s.paymentTerms,
            notes: s.notes,
            isActive: true,
          },
        },
        { upsert: true }
      );
    }

    // 3. Seed Categories
    const catCount = await CategoryModel.countDocuments();
    if (catCount === 0) {
      const createdCats = [];
      for (const c of MEMORY_CATEGORIES) {
        const doc = await CategoryModel.findOneAndUpdate(
          { code: c.code },
          {
            $setOnInsert: {
              name: c.name,
              code: c.code,
              description: c.description,
              taxRate: c.taxRate,
            },
          },
          { upsert: true, new: true }
        );
        createdCats.push(doc);
      }

      // 4. Seed Products
      const prodCount = await ProductModel.countDocuments();
      if (prodCount === 0) {
        for (let i = 0; i < MEMORY_PRODUCTS.length; i++) {
          const p = MEMORY_PRODUCTS[i];
          const catIndex = i % createdCats.length;
          await ProductModel.findOneAndUpdate(
            { barcode: p.barcode },
            {
              $setOnInsert: {
                barcode: p.barcode,
                sku: p.sku,
                name: p.name,
                categoryId: createdCats[catIndex]._id,
                costPrice: p.costPrice,
                sellingPrice: p.sellingPrice,
                taxRate: p.taxRate,
                stockQuantity: p.stockQuantity,
                minStockAlert: p.minStockAlert,
                unit: p.unit,
                isActive: p.isActive,
              },
            },
            { upsert: true }
          );
        }
      }
    }

    // 4. Seed Cash Shifts if empty
    const shiftCount = await CashShiftModel.countDocuments();
    if (shiftCount === 0) {
      const cashierUser = await UserModel.findOne({ username: "cashier" });
      for (const cs of MEMORY_CASH_SHIFTS) {
        try {
          await CashShiftModel.create({
            shiftNumber: cs.shiftNumber,
            cashierId: cashierUser?._id || cs.cashierId,
            cashierName: cs.cashierName,
            status: cs.status,
            startTime: cs.startTime,
            endTime: cs.endTime,
            startingFloat: cs.startingFloat,
            denominations: cs.denominations,
            totalCashSales: cs.totalCashSales,
            totalCashRefunds: cs.totalCashRefunds,
            totalCashIn: cs.totalCashIn,
            totalCashOut: cs.totalCashOut,
            expectedCash: cs.expectedCash,
            actualCash: cs.actualCash,
            closingDenominations: cs.closingDenominations,
            difference: cs.difference,
            closingNotes: cs.closingNotes,
            transactions: cs.transactions,
          });
        } catch {}
      }
    }

    // 5. Seed Expenses if empty
    const expenseCount = await ExpenseModel.countDocuments();
    if (expenseCount === 0) {
      const adminUser = await UserModel.findOne({ username: "admin" });
      for (const e of MEMORY_EXPENSES) {
        try {
          await ExpenseModel.create({
            expenseNumber: e.expenseNumber,
            category: e.category,
            description: e.description,
            amount: e.amount,
            paymentMethod: e.paymentMethod,
            payee: e.payee,
            referenceNumber: e.referenceNumber,
            expenseDate: e.expenseDate,
            recordedById: adminUser?._id || e.recordedById,
            recordedByName: e.recordedByName,
            status: e.status,
            paidFromCashDrawer: e.paidFromCashDrawer,
            notes: e.notes,
          });
        } catch {}
      }
    }

    // 6. Seed Audit Logs if empty
    const auditCount = await AuditLogModel.countDocuments();
    if (auditCount === 0) {
      for (const a of MEMORY_AUDIT_LOGS) {
        try {
          await AuditLogModel.create({
            module: a.module,
            action: a.action,
            userId: a.userId,
            userName: a.userName,
            userRole: a.userRole,
            entityId: a.entityId,
            entityType: a.entityType,
            details: a.details,
            severity: a.severity,
            ipAddress: a.ipAddress || "127.0.0.1",
            createdAt: a.createdAt,
          });
        } catch {}
      }
    }
  } catch (err: unknown) {
    const error = err as { code?: number; message?: string };
    if (error?.code !== 11000) {
      console.warn("MongoDB auto-seed note:", error?.message || err);
    }
  }
}

export async function getDataSourceStatus(): Promise<{ mode: "mongodb" | "memory"; connected: boolean }> {
  await connectToDatabase();
  const connected = isMongoConnected();
  if (connected) {
    await seedMongoIfEmpty();
    return { mode: "mongodb", connected: true };
  }
  await initMemoryUsers();
  return { mode: "memory", connected: false };
}

// ----------------- USERS -----------------
export async function findUserByUsername(username: string): Promise<(IUser & { passwordHash: string }) | null> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const user = await UserModel.findOne({ username: username.toLowerCase().trim() }).lean();
      if (user) {
        return {
          _id: user._id.toString(),
          username: user.username,
          name: user.name,
          role: user.role,
          isActive: user.isActive,
          passwordHash: user.passwordHash,
          createdAt: user.createdAt,
        };
      }
    } catch (err) {
      console.warn("Mongo findUser fallback:", err);
    }
  }

  await initMemoryUsers();
  const mem = MEMORY_USERS.find((u) => u.username.toLowerCase() === username.toLowerCase().trim());
  return mem || null;
}

export async function getAllUsers(): Promise<IUser[]> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const users = await UserModel.find().select("-passwordHash").sort({ createdAt: -1 }).lean();
      return users.map((u) => ({
        _id: u._id.toString(),
        username: u.username,
        name: u.name,
        role: u.role,
        isActive: u.isActive,
        createdAt: u.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getAllUsers fallback:", err);
    }
  }

  await initMemoryUsers();
  return MEMORY_USERS.map(({ passwordHash: _, ...rest }) => rest);
}

// ----------------- CATEGORIES -----------------
export async function getCategories(): Promise<ICategory[]> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const docs = await CategoryModel.find().sort({ name: 1 }).lean();
      return docs.map((d) => ({
        _id: d._id.toString(),
        name: d.name,
        code: d.code,
        description: d.description,
        taxRate: d.taxRate,
        createdAt: d.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getCategories fallback:", err);
    }
  }
  return [...MEMORY_CATEGORIES];
}

export async function createCategory(data: {
  name: string;
  code: string;
  description?: string;
  taxRate: number;
}): Promise<ICategory> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const doc = await CategoryModel.create(data);
      return {
        _id: doc._id.toString(),
        name: doc.name,
        code: doc.code,
        description: doc.description,
        taxRate: doc.taxRate,
        createdAt: doc.createdAt,
      };
    } catch (err) {
      console.warn("Mongo createCategory fallback:", err);
    }
  }

  const newCat: ICategory = {
    _id: `cat_${Date.now()}`,
    name: data.name,
    code: data.code.toUpperCase(),
    description: data.description || "",
    taxRate: Number(data.taxRate) || 0,
    createdAt: new Date().toISOString(),
  };
  MEMORY_CATEGORIES.push(newCat);
  return newCat;
}

export async function updateCategory(
  id: string,
  data: Partial<Omit<ICategory, "_id">>
): Promise<ICategory | null> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const doc = await CategoryModel.findByIdAndUpdate(id, data, { new: true }).lean();
      if (doc) {
        return {
          _id: doc._id.toString(),
          name: doc.name,
          code: doc.code,
          description: doc.description,
          taxRate: doc.taxRate,
        };
      }
    } catch (err) {
      console.warn("Mongo updateCategory fallback:", err);
    }
  }

  const idx = MEMORY_CATEGORIES.findIndex((c) => c._id === id);
  if (idx !== -1) {
    MEMORY_CATEGORIES[idx] = { ...MEMORY_CATEGORIES[idx], ...data };
    return MEMORY_CATEGORIES[idx];
  }
  return null;
}

export async function deleteCategory(id: string): Promise<boolean> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      await CategoryModel.findByIdAndDelete(id);
      return true;
    } catch (err) {
      console.warn("Mongo deleteCategory fallback:", err);
    }
  }

  const idx = MEMORY_CATEGORIES.findIndex((c) => c._id === id);
  if (idx !== -1) {
    MEMORY_CATEGORIES.splice(idx, 1);
    return true;
  }
  return false;
}

// ----------------- PRODUCTS -----------------
export async function getProducts(options?: {
  search?: string;
  categoryId?: string;
  limit?: number;
}): Promise<IProduct[]> {
  const { connected } = await getDataSourceStatus();
  const search = options?.search?.trim();
  const categoryId = options?.categoryId;

  if (connected) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const query: any = { isActive: true };
      if (categoryId && categoryId !== "ALL") {
        query.categoryId = categoryId;
      }
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: "i" } },
          { barcode: { $regex: search, $options: "i" } },
          { sku: { $regex: search, $options: "i" } },
        ];
      }

      const docs = await ProductModel.find(query)
        .populate("categoryId", "name")
        .sort({ name: 1 })
        .limit(options?.limit || 100)
        .lean();

      return docs.map((d) => ({
        _id: d._id.toString(),
        barcode: d.barcode,
        sku: d.sku,
        name: d.name,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        categoryId: (d.categoryId as any)?._id?.toString() || d.categoryId?.toString(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        categoryName: (d.categoryId as any)?.name || "General",
        costPrice: d.costPrice,
        sellingPrice: d.sellingPrice,
        taxRate: d.taxRate,
        stockQuantity: d.stockQuantity,
        minStockAlert: d.minStockAlert,
        unit: d.unit,
        isActive: d.isActive,
        createdAt: d.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getProducts fallback:", err);
    }
  }

  let list = MEMORY_PRODUCTS.filter((p) => p.isActive);
  if (categoryId && categoryId !== "ALL") {
    list = list.filter((p) => p.categoryId === categoryId);
  }
  if (search) {
    const s = search.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        p.barcode.toLowerCase().includes(s) ||
        p.sku.toLowerCase().includes(s)
    );
  }
  return list;
}

export async function getProductByBarcode(barcode: string): Promise<IProduct | null> {
  const clean = barcode.trim();
  const { connected } = await getDataSourceStatus();

  if (connected) {
    try {
      const doc = await ProductModel.findOne({ barcode: clean, isActive: true })
        .populate("categoryId", "name")
        .lean();
      if (doc) {
        return {
          _id: doc._id.toString(),
          barcode: doc.barcode,
          sku: doc.sku,
          name: doc.name,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          categoryId: (doc.categoryId as any)?._id?.toString() || doc.categoryId?.toString(),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          categoryName: (doc.categoryId as any)?.name || "General",
          costPrice: doc.costPrice,
          sellingPrice: doc.sellingPrice,
          taxRate: doc.taxRate,
          stockQuantity: doc.stockQuantity,
          minStockAlert: doc.minStockAlert,
          unit: doc.unit,
          isActive: doc.isActive,
        };
      }
    } catch (err) {
      console.warn("Mongo getProductByBarcode fallback:", err);
    }
  }

  const p = MEMORY_PRODUCTS.find((item) => item.barcode === clean && item.isActive);
  return p || null;
}

export async function createProduct(data: {
  barcode: string;
  sku: string;
  name: string;
  categoryId: string;
  costPrice: number;
  sellingPrice: number;
  taxRate: number;
  stockQuantity: number;
  minStockAlert: number;
  unit: string;
}): Promise<IProduct> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const doc = await ProductModel.create({
        ...data,
        isActive: true,
      });
      const populated = await doc.populate("categoryId", "name");

      // Log initial inventory movement
      if (data.stockQuantity > 0) {
        await recordInventoryMovement({
          productId: doc._id.toString(),
          productName: doc.name,
          barcode: doc.barcode,
          type: "MANUAL_ADJUSTMENT",
          quantityChange: data.stockQuantity,
          previousStock: 0,
          newStock: data.stockQuantity,
          reason: "Initial product stock on creation",
          performedBy: "Admin",
          referenceId: "PRODUCT_INIT",
        });
      }

      return {
        _id: doc._id.toString(),
        barcode: doc.barcode,
        sku: doc.sku,
        name: doc.name,
        categoryId: data.categoryId,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        categoryName: (populated.categoryId as any)?.name || "General",
        costPrice: doc.costPrice,
        sellingPrice: doc.sellingPrice,
        taxRate: doc.taxRate,
        stockQuantity: doc.stockQuantity,
        minStockAlert: doc.minStockAlert,
        unit: doc.unit,
        isActive: true,
      };
    } catch (err) {
      console.warn("Mongo createProduct fallback:", err);
    }
  }

  const cat = MEMORY_CATEGORIES.find((c) => c._id === data.categoryId);
  const newProd: IProduct = {
    _id: `prod_${Date.now()}`,
    ...data,
    categoryName: cat?.name || "General",
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  MEMORY_PRODUCTS.push(newProd);

  recordInventoryMovement({
    productId: newProd._id,
    productName: newProd.name,
    barcode: newProd.barcode,
    type: "MANUAL_ADJUSTMENT",
    quantityChange: data.stockQuantity,
    previousStock: 0,
    newStock: data.stockQuantity,
    reason: "Initial product stock on creation",
    performedBy: "Admin",
    referenceId: "PRODUCT_INIT",
  });

  return newProd;
}

export async function updateProduct(
  id: string,
  data: Partial<Omit<IProduct, "_id">>
): Promise<IProduct | null> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const doc = await ProductModel.findByIdAndUpdate(id, data, { new: true })
        .populate("categoryId", "name")
        .lean();
      if (doc) {
        return {
          _id: doc._id.toString(),
          barcode: doc.barcode,
          sku: doc.sku,
          name: doc.name,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          categoryId: (doc.categoryId as any)?._id?.toString() || doc.categoryId?.toString(),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          categoryName: (doc.categoryId as any)?.name || "General",
          costPrice: doc.costPrice,
          sellingPrice: doc.sellingPrice,
          taxRate: doc.taxRate,
          stockQuantity: doc.stockQuantity,
          minStockAlert: doc.minStockAlert,
          unit: doc.unit,
          isActive: doc.isActive,
        };
      }
    } catch (err) {
      console.warn("Mongo updateProduct fallback:", err);
    }
  }

  const idx = MEMORY_PRODUCTS.findIndex((p) => p._id === id);
  if (idx !== -1) {
    MEMORY_PRODUCTS[idx] = { ...MEMORY_PRODUCTS[idx], ...data };
    return MEMORY_PRODUCTS[idx];
  }
  return null;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      await ProductModel.findByIdAndUpdate(id, { isActive: false });
      return true;
    } catch (err) {
      console.warn("Mongo deleteProduct fallback:", err);
    }
  }

  const idx = MEMORY_PRODUCTS.findIndex((p) => p._id === id);
  if (idx !== -1) {
    MEMORY_PRODUCTS[idx].isActive = false;
    return true;
  }
  return false;
}

// ================= PHASE 2: INVENTORY MOVEMENTS =================

export async function recordInventoryMovement(data: {
  productId: string;
  productName: string;
  barcode: string;
  type: MovementType;
  quantityChange: number;
  previousStock: number;
  newStock: number;
  reason?: string;
  performedBy: string;
  referenceId?: string;
}): Promise<IInventoryMovement> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const doc = await InventoryMovementModel.create(data);
      return {
        _id: doc._id.toString(),
        productId: doc.productId.toString(),
        productName: doc.productName,
        barcode: doc.barcode,
        type: doc.type,
        quantityChange: doc.quantityChange,
        previousStock: doc.previousStock,
        newStock: doc.newStock,
        reason: doc.reason,
        performedBy: doc.performedBy,
        referenceId: doc.referenceId,
        createdAt: doc.createdAt,
      };
    } catch (err) {
      console.warn("Mongo recordInventoryMovement fallback:", err);
    }
  }

  const memMovement: IInventoryMovement = {
    _id: `mov_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    ...data,
    createdAt: new Date().toISOString(),
  };
  MEMORY_MOVEMENTS.unshift(memMovement);
  return memMovement;
}

export async function getInventoryMovements(filters?: {
  productId?: string;
  type?: MovementType;
  limit?: number;
}): Promise<IInventoryMovement[]> {
  const { connected } = await getDataSourceStatus();
  const limit = filters?.limit || 100;

  if (connected) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const query: any = {};
      if (filters?.productId) query.productId = filters.productId;
      if (filters?.type) query.type = filters.type;

      const docs = await InventoryMovementModel.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();

      return docs.map((d) => ({
        _id: d._id.toString(),
        productId: d.productId.toString(),
        productName: d.productName,
        barcode: d.barcode,
        type: d.type,
        quantityChange: d.quantityChange,
        previousStock: d.previousStock,
        newStock: d.newStock,
        reason: d.reason,
        performedBy: d.performedBy,
        referenceId: d.referenceId,
        createdAt: d.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getInventoryMovements fallback:", err);
    }
  }

  let list = [...MEMORY_MOVEMENTS];
  if (filters?.productId) list = list.filter((m) => m.productId === filters.productId);
  if (filters?.type) list = list.filter((m) => m.type === filters.type);
  return list.slice(0, limit);
}

export async function createManualAdjustment(data: {
  productId: string;
  quantityChange: number;
  reason: string;
  performedBy: string;
  type?: MovementType;
}): Promise<IProduct | null> {
  const { connected } = await getDataSourceStatus();
  const movementType = data.type || (data.quantityChange < 0 ? "DAMAGE_LOSS" : "MANUAL_ADJUSTMENT");

  if (connected) {
    try {
      const prod = await ProductModel.findById(data.productId);
      if (!prod) return null;

      const previousStock = prod.stockQuantity;
      const newStock = Math.max(0, previousStock + data.quantityChange);

      prod.stockQuantity = newStock;
      await prod.save();

      await recordInventoryMovement({
        productId: prod._id.toString(),
        productName: prod.name,
        barcode: prod.barcode,
        type: movementType,
        quantityChange: data.quantityChange,
        previousStock,
        newStock,
        reason: data.reason,
        performedBy: data.performedBy,
        referenceId: "MANUAL_ADJUST",
      });

      return {
        _id: prod._id.toString(),
        barcode: prod.barcode,
        sku: prod.sku,
        name: prod.name,
        categoryId: prod.categoryId.toString(),
        costPrice: prod.costPrice,
        sellingPrice: prod.sellingPrice,
        taxRate: prod.taxRate,
        stockQuantity: prod.stockQuantity,
        minStockAlert: prod.minStockAlert,
        unit: prod.unit,
        isActive: prod.isActive,
      };
    } catch (err) {
      console.warn("Mongo createManualAdjustment fallback:", err);
    }
  }

  const idx = MEMORY_PRODUCTS.findIndex((p) => p._id === data.productId);
  if (idx === -1) return null;

  const prod = MEMORY_PRODUCTS[idx];
  const previousStock = prod.stockQuantity;
  const newStock = Math.max(0, previousStock + data.quantityChange);
  prod.stockQuantity = newStock;

  await recordInventoryMovement({
    productId: prod._id,
    productName: prod.name,
    barcode: prod.barcode,
    type: movementType,
    quantityChange: data.quantityChange,
    previousStock,
    newStock,
    reason: data.reason,
    performedBy: data.performedBy,
    referenceId: "MANUAL_ADJUST",
  });

  return prod;
}

// ================= PHASE 2: SUPPLIERS =================

export async function getSuppliers(): Promise<ISupplier[]> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const docs = await SupplierModel.find({ isActive: true }).sort({ name: 1 }).lean();
      return docs.map((d) => ({
        _id: d._id.toString(),
        name: d.name,
        code: d.code,
        contactPerson: d.contactPerson,
        email: d.email,
        phone: d.phone,
        address: d.address,
        taxId: d.taxId,
        paymentTerms: d.paymentTerms,
        notes: d.notes,
        isActive: d.isActive,
        createdAt: d.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getSuppliers fallback:", err);
    }
  }
  return MEMORY_SUPPLIERS.filter((s) => s.isActive);
}

export async function createSupplier(data: {
  name: string;
  code: string;
  contactPerson: string;
  email: string;
  phone: string;
  address?: string;
  taxId?: string;
  paymentTerms?: string;
  notes?: string;
}): Promise<ISupplier> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const doc = await SupplierModel.create({ ...data, isActive: true });
      return {
        _id: doc._id.toString(),
        name: doc.name,
        code: doc.code,
        contactPerson: doc.contactPerson,
        email: doc.email,
        phone: doc.phone,
        address: doc.address,
        taxId: doc.taxId,
        paymentTerms: doc.paymentTerms,
        notes: doc.notes,
        isActive: doc.isActive,
        createdAt: doc.createdAt,
      };
    } catch (err) {
      console.warn("Mongo createSupplier fallback:", err);
    }
  }

  const newSup: ISupplier = {
    _id: `sup_${Date.now()}`,
    ...data,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  MEMORY_SUPPLIERS.push(newSup);
  return newSup;
}

export async function updateSupplier(
  id: string,
  data: Partial<Omit<ISupplier, "_id">>
): Promise<ISupplier | null> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const doc = await SupplierModel.findByIdAndUpdate(id, data, { new: true }).lean();
      if (doc) {
        return {
          _id: doc._id.toString(),
          name: doc.name,
          code: doc.code,
          contactPerson: doc.contactPerson,
          email: doc.email,
          phone: doc.phone,
          address: doc.address,
          taxId: doc.taxId,
          paymentTerms: doc.paymentTerms,
          notes: doc.notes,
          isActive: doc.isActive,
          createdAt: doc.createdAt,
        };
      }
    } catch (err) {
      console.warn("Mongo updateSupplier fallback:", err);
    }
  }

  const idx = MEMORY_SUPPLIERS.findIndex((s) => s._id === id);
  if (idx !== -1) {
    MEMORY_SUPPLIERS[idx] = { ...MEMORY_SUPPLIERS[idx], ...data };
    return MEMORY_SUPPLIERS[idx];
  }
  return null;
}

export async function deleteSupplier(id: string): Promise<boolean> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      await SupplierModel.findByIdAndUpdate(id, { isActive: false });
      return true;
    } catch (err) {
      console.warn("Mongo deleteSupplier fallback:", err);
    }
  }

  const idx = MEMORY_SUPPLIERS.findIndex((s) => s._id === id);
  if (idx !== -1) {
    MEMORY_SUPPLIERS[idx].isActive = false;
    return true;
  }
  return false;
}

// ================= PHASE 2: PURCHASE ORDERS =================

export async function getPurchaseOrders(limit = 50): Promise<IPurchaseOrder[]> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const docs = await PurchaseOrderModel.find().sort({ createdAt: -1 }).limit(limit).lean();
      return docs.map((d) => ({
        _id: d._id.toString(),
        poNumber: d.poNumber,
        supplierId: d.supplierId.toString(),
        supplierName: d.supplierName,
        items: d.items.map((i) => ({
          productId: i.productId.toString(),
          barcode: i.barcode,
          name: i.name,
          costPrice: i.costPrice,
          orderedQuantity: i.orderedQuantity,
          receivedQuantity: i.receivedQuantity,
          subtotal: i.subtotal,
        })),
        totalAmount: d.totalAmount,
        status: d.status,
        orderDate: d.orderDate,
        expectedDeliveryDate: d.expectedDeliveryDate,
        receivedDate: d.receivedDate,
        notes: d.notes,
        createdById: d.createdById.toString(),
        createdByName: d.createdByName,
        createdAt: d.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getPurchaseOrders fallback:", err);
    }
  }
  return [...MEMORY_PURCHASE_ORDERS].slice(0, limit);
}

export async function getPurchaseOrderById(id: string): Promise<IPurchaseOrder | null> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const d = await PurchaseOrderModel.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : undefined }, { poNumber: id }],
      }).lean();

      if (d) {
        return {
          _id: d._id.toString(),
          poNumber: d.poNumber,
          supplierId: d.supplierId.toString(),
          supplierName: d.supplierName,
          items: d.items.map((i) => ({
            productId: i.productId.toString(),
            barcode: i.barcode,
            name: i.name,
            costPrice: i.costPrice,
            orderedQuantity: i.orderedQuantity,
            receivedQuantity: i.receivedQuantity,
            subtotal: i.subtotal,
          })),
          totalAmount: d.totalAmount,
          status: d.status,
          orderDate: d.orderDate,
          expectedDeliveryDate: d.expectedDeliveryDate,
          receivedDate: d.receivedDate,
          notes: d.notes,
          createdById: d.createdById.toString(),
          createdByName: d.createdByName,
          createdAt: d.createdAt,
        };
      }
    } catch (err) {
      console.warn("Mongo getPurchaseOrderById fallback:", err);
    }
  }

  const p = MEMORY_PURCHASE_ORDERS.find((o) => o._id === id || o.poNumber === id);
  return p || null;
}

export async function createPurchaseOrder(data: {
  supplierId: string;
  supplierName: string;
  items: {
    productId: string;
    barcode: string;
    name: string;
    costPrice: number;
    orderedQuantity: number;
  }[];
  expectedDeliveryDate?: string;
  notes?: string;
  createdById: string;
  createdByName: string;
}): Promise<IPurchaseOrder> {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(100 + Math.random() * 900);
  const poNumber = `PO-${dateStr}-${rand}`;

  const items = data.items.map((i) => ({
    ...i,
    receivedQuantity: 0,
    subtotal: Number((i.costPrice * i.orderedQuantity).toFixed(2)),
  }));

  const totalAmount = items.reduce((s, i) => s + i.subtotal, 0);
  const { connected } = await getDataSourceStatus();

  if (connected) {
    try {
      const doc = await PurchaseOrderModel.create({
        poNumber,
        supplierId: data.supplierId,
        supplierName: data.supplierName,
        items,
        totalAmount,
        status: "ORDERED",
        expectedDeliveryDate: data.expectedDeliveryDate,
        notes: data.notes || "",
        createdById: data.createdById,
        createdByName: data.createdByName,
      });

      return {
        _id: doc._id.toString(),
        poNumber: doc.poNumber,
        supplierId: doc.supplierId.toString(),
        supplierName: doc.supplierName,
        items: doc.items.map((i) => ({
          productId: i.productId.toString(),
          barcode: i.barcode,
          name: i.name,
          costPrice: i.costPrice,
          orderedQuantity: i.orderedQuantity,
          receivedQuantity: i.receivedQuantity,
          subtotal: i.subtotal,
        })),
        totalAmount: doc.totalAmount,
        status: doc.status,
        orderDate: doc.orderDate,
        expectedDeliveryDate: doc.expectedDeliveryDate,
        receivedDate: doc.receivedDate,
        notes: doc.notes,
        createdById: doc.createdById.toString(),
        createdByName: doc.createdByName,
        createdAt: doc.createdAt,
      };
    } catch (err) {
      console.warn("Mongo createPurchaseOrder fallback:", err);
    }
  }

  const newPO: IPurchaseOrder = {
    _id: `po_${Date.now()}`,
    poNumber,
    supplierId: data.supplierId,
    supplierName: data.supplierName,
    items,
    totalAmount,
    status: "ORDERED",
    orderDate: new Date().toISOString(),
    expectedDeliveryDate: data.expectedDeliveryDate,
    notes: data.notes || "",
    createdById: data.createdById,
    createdByName: data.createdByName,
    createdAt: new Date().toISOString(),
  };
  MEMORY_PURCHASE_ORDERS.unshift(newPO);
  return newPO;
}

export async function updatePurchaseOrderStatus(
  id: string,
  newStatus: POStatus,
  performedBy = "Inventory Manager"
): Promise<IPurchaseOrder | null> {
  const { connected } = await getDataSourceStatus();

  if (connected) {
    try {
      const po = await PurchaseOrderModel.findById(id);
      if (!po) return null;

      const oldStatus = po.status;
      po.status = newStatus;

      // If transitioning to RECEIVED, increment product inventory & log movements!
      if (newStatus === "RECEIVED" && oldStatus !== "RECEIVED") {
        po.receivedDate = new Date();
        for (const item of po.items) {
          item.receivedQuantity = item.orderedQuantity;

          const prod = await ProductModel.findById(item.productId);
          if (prod) {
            const prevStock = prod.stockQuantity;
            const newStock = prevStock + item.orderedQuantity;
            prod.stockQuantity = newStock;
            await prod.save();

            await recordInventoryMovement({
              productId: prod._id.toString(),
              productName: prod.name,
              barcode: prod.barcode,
              type: "PURCHASE_RECEIPT",
              quantityChange: item.orderedQuantity,
              previousStock: prevStock,
              newStock,
              reason: `PO Received: ${po.poNumber}`,
              performedBy,
              referenceId: po.poNumber,
            });
          }
        }
      }

      await po.save();

      return {
        _id: po._id.toString(),
        poNumber: po.poNumber,
        supplierId: po.supplierId.toString(),
        supplierName: po.supplierName,
        items: po.items.map((i) => ({
          productId: i.productId.toString(),
          barcode: i.barcode,
          name: i.name,
          costPrice: i.costPrice,
          orderedQuantity: i.orderedQuantity,
          receivedQuantity: i.receivedQuantity,
          subtotal: i.subtotal,
        })),
        totalAmount: po.totalAmount,
        status: po.status,
        orderDate: po.orderDate,
        expectedDeliveryDate: po.expectedDeliveryDate,
        receivedDate: po.receivedDate,
        notes: po.notes,
        createdById: po.createdById.toString(),
        createdByName: po.createdByName,
        createdAt: po.createdAt,
      };
    } catch (err) {
      console.warn("Mongo updatePurchaseOrderStatus fallback:", err);
    }
  }

  const idx = MEMORY_PURCHASE_ORDERS.findIndex((o) => o._id === id || o.poNumber === id);
  if (idx === -1) return null;

  const po = MEMORY_PURCHASE_ORDERS[idx];
  const oldStatus = po.status;
  po.status = newStatus;

  if (newStatus === "RECEIVED" && oldStatus !== "RECEIVED") {
    po.receivedDate = new Date().toISOString();
    for (const item of po.items) {
      item.receivedQuantity = item.orderedQuantity;
      const prod = MEMORY_PRODUCTS.find((p) => p._id === item.productId || p.barcode === item.barcode);
      if (prod) {
        const prevStock = prod.stockQuantity;
        const newStock = prevStock + item.orderedQuantity;
        prod.stockQuantity = newStock;

        await recordInventoryMovement({
          productId: prod._id,
          productName: prod.name,
          barcode: prod.barcode,
          type: "PURCHASE_RECEIPT",
          quantityChange: item.orderedQuantity,
          previousStock: prevStock,
          newStock,
          reason: `PO Received: ${po.poNumber}`,
          performedBy,
          referenceId: po.poNumber,
        });
      }
    }
  }

  return po;
}

// ================= PHASE 2: RETURNS & REFUNDS =================

export async function getReturns(limit = 50): Promise<IReturn[]> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const docs = await ReturnModel.find().sort({ createdAt: -1 }).limit(limit).lean();
      if (docs && docs.length > 0) {
        return docs.map((d) => ({
          _id: d._id.toString(),
          returnNumber: d.returnNumber,
          orderId: d.orderId?.toString(),
          orderNumber: d.orderNumber,
          items: (d.items || []).map((i: any) => ({
            productId: i.productId?.toString?.() || "",
            barcode: i.barcode || "",
            name: i.name || i.productName || "Product",
            unitPrice: Number(i.unitPrice ?? i.price ?? 0),
            quantityReturned: Number(i.quantityReturned ?? i.quantity ?? 1),
            refundAmount: Number(i.refundAmount ?? ((i.unitPrice ?? i.price ?? 0) * (i.quantityReturned ?? i.quantity ?? 1))),
            condition: (i.condition === "DAMAGED" ? "DAMAGED" : "SELLABLE") as "SELLABLE" | "DAMAGED",
            reason: i.reason || "Customer return",
          })),
          totalRefund: Number(d.totalRefund || 0),
          refundMethod: d.refundMethod || "CASH",
          cashierId: d.cashierId?.toString?.() || "user_cashier",
          cashierName: d.cashierName || "Cashier",
          customerName: d.customerName || "Customer",
          notes: d.notes || "",
          createdAt: d.createdAt,
        }));
      }
    } catch (err) {
      console.warn("Mongo getReturns fallback:", err);
    }
  }
  return [...MEMORY_RETURNS].slice(0, limit);
}

export async function createReturn(data: {
  orderId?: string;
  orderNumber: string;
  items: {
    productId: string;
    barcode?: string;
    name?: string;
    productName?: string;
    unitPrice?: number;
    price?: number;
    quantityReturned?: number;
    quantity?: number;
    refundAmount?: number;
    condition?: "SELLABLE" | "DAMAGED";
    reason?: string;
  }[];
  refundMethod: "CASH" | "CARD" | "STORE_CREDIT";
  cashierId: string;
  cashierName: string;
  customerName?: string;
  notes?: string;
}): Promise<IReturn> {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  const timeSuffix = Date.now().toString().slice(-4);
  const returnNumber = `RET-${dateStr}-${timeSuffix}${rand}`;

  // Normalize items to guarantee valid numbers and standard field names
  const normalizedItems: IReturnItem[] = (data.items || []).map((i) => {
    const qty = Math.max(1, Number(i.quantityReturned ?? i.quantity ?? 1));
    const price = Math.max(0, Number(i.unitPrice ?? i.price ?? 0));
    const refundAmt = Number(i.refundAmount != null ? i.refundAmount : (price * qty));
    return {
      productId: i.productId?.toString?.() || "prod_item",
      barcode: i.barcode || "N/A",
      name: i.name || i.productName || "Product",
      unitPrice: price,
      quantityReturned: qty,
      refundAmount: refundAmt,
      condition: (i.condition === "DAMAGED" ? "DAMAGED" : "SELLABLE") as "SELLABLE" | "DAMAGED",
      reason: i.reason || "Customer return",
    };
  });

  const totalRefund = normalizedItems.reduce((sum, i) => sum + i.refundAmount, 0);

  const { connected } = await getDataSourceStatus();

  if (connected) {
    try {
      // Process inventory adjustments for returned items
      for (const item of normalizedItems) {
        let prod = null;
        if (/^[0-9a-fA-F]{24}$/.test(item.productId)) {
          prod = await ProductModel.findById(item.productId);
        }
        if (!prod && item.barcode && item.barcode !== "N/A") {
          prod = await ProductModel.findOne({ barcode: item.barcode });
        }

        if (prod) {
          const prevStock = Number(prod.stockQuantity) || 0;
          // Only restock sellable items
          if (item.condition === "SELLABLE") {
            const newStock = prevStock + item.quantityReturned;
            await ProductModel.updateOne({ _id: prod._id }, { $set: { stockQuantity: newStock } });

            await recordInventoryMovement({
              productId: prod._id.toString(),
              productName: prod.name,
              barcode: prod.barcode,
              type: "CUSTOMER_RETURN",
              quantityChange: item.quantityReturned,
              previousStock: prevStock,
              newStock,
              reason: `Customer return (${item.reason})`,
              performedBy: data.cashierName,
              referenceId: returnNumber,
            }).catch(() => {});
          } else {
            // Damaged/Defective item: Log damage audit movement without increasing stock
            await recordInventoryMovement({
              productId: prod._id.toString(),
              productName: prod.name,
              barcode: prod.barcode,
              type: "DAMAGE_LOSS",
              quantityChange: 0,
              previousStock: prevStock,
              newStock: prevStock,
              reason: `Returned as damaged: ${item.reason} (Discarded)`,
              performedBy: data.cashierName,
              referenceId: returnNumber,
            }).catch(() => {});
          }
        }
      }

      const doc = await ReturnModel.create({
        returnNumber,
        orderId: data.orderId || undefined,
        orderNumber: data.orderNumber,
        items: normalizedItems,
        totalRefund,
        refundMethod: data.refundMethod,
        cashierId: data.cashierId || "user_cashier",
        cashierName: data.cashierName || "Cashier",
        customerName: data.customerName || "Customer",
        notes: data.notes || "",
      });

      const retObj: IReturn = {
        _id: doc._id.toString(),
        returnNumber: doc.returnNumber,
        orderId: doc.orderId?.toString(),
        orderNumber: doc.orderNumber,
        items: doc.items.map((i: any) => ({
          productId: i.productId?.toString?.() || "",
          barcode: i.barcode || "N/A",
          name: i.name,
          unitPrice: Number(i.unitPrice),
          quantityReturned: Number(i.quantityReturned),
          refundAmount: Number(i.refundAmount),
          condition: i.condition,
          reason: i.reason,
        })),
        totalRefund: Number(doc.totalRefund),
        refundMethod: doc.refundMethod,
        cashierId: doc.cashierId?.toString?.() || data.cashierId,
        cashierName: doc.cashierName,
        customerName: doc.customerName,
        notes: doc.notes,
        createdAt: doc.createdAt,
      };

      // Always also sync to in-memory store for instant zero-latency UI access
      MEMORY_RETURNS.unshift(retObj);

      if (data.refundMethod === "CASH") {
        await recordCashTransaction({
          cashierId: data.cashierId,
          type: "REFUND",
          amount: totalRefund,
          reason: `Customer Refund: ${returnNumber}`,
          performedBy: data.cashierName,
          referenceId: returnNumber,
        }).catch(() => {});
      }

      await recordAuditLog({
        module: "RETURNS",
        action: "SALE_REFUNDED",
        userId: data.cashierId,
        userName: data.cashierName,
        userRole: "CASHIER",
        entityId: returnNumber,
        entityType: "Return",
        details: `Processed return ${returnNumber} for invoice ${data.orderNumber} (Rs. ${totalRefund.toFixed(2)} refunded via ${data.refundMethod})`,
        severity: "WARNING",
      }).catch(() => {});

      return retObj;
    } catch (err) {
      console.error("Mongo createReturn error:", err);
    }
  }

  // Memory fallback
  for (const item of normalizedItems) {
    const prod = MEMORY_PRODUCTS.find((p) => p._id === item.productId || (item.barcode && p.barcode === item.barcode));
    if (prod) {
      const prevStock = Number(prod.stockQuantity) || 0;
      if (item.condition === "SELLABLE") {
        const newStock = prevStock + item.quantityReturned;
        prod.stockQuantity = newStock;

        await recordInventoryMovement({
          productId: prod._id,
          productName: prod.name,
          barcode: prod.barcode,
          type: "CUSTOMER_RETURN",
          quantityChange: item.quantityReturned,
          previousStock: prevStock,
          newStock,
          reason: `Customer return (${item.reason})`,
          performedBy: data.cashierName,
          referenceId: returnNumber,
        }).catch(() => {});
      } else {
        await recordInventoryMovement({
          productId: prod._id,
          productName: prod.name,
          barcode: prod.barcode,
          type: "DAMAGE_LOSS",
          quantityChange: 0,
          previousStock: prevStock,
          newStock: prevStock,
          reason: `Returned as damaged: ${item.reason} (Discarded)`,
          performedBy: data.cashierName,
          referenceId: returnNumber,
        }).catch(() => {});
      }
    }
  }

  const newRet: IReturn = {
    _id: `ret_${Date.now()}`,
    returnNumber,
    orderId: data.orderId,
    orderNumber: data.orderNumber,
    items: normalizedItems,
    totalRefund,
    refundMethod: data.refundMethod,
    cashierId: data.cashierId,
    cashierName: data.cashierName,
    customerName: data.customerName || "Customer",
    notes: data.notes || "",
    createdAt: new Date().toISOString(),
  };
  MEMORY_RETURNS.unshift(newRet);

  if (data.refundMethod === "CASH") {
    await recordCashTransaction({
      cashierId: data.cashierId,
      type: "REFUND",
      amount: totalRefund,
      reason: `Customer Refund: ${returnNumber}`,
      performedBy: data.cashierName,
      referenceId: returnNumber,
    }).catch(() => {});
  }

  await recordAuditLog({
    module: "RETURNS",
    action: "SALE_REFUNDED",
    userId: data.cashierId,
    userName: data.cashierName,
    userRole: "CASHIER",
    entityId: returnNumber,
    entityType: "Return",
    details: `Processed return ${returnNumber} for invoice ${data.orderNumber} (Rs. ${totalRefund.toFixed(2)} refunded via ${data.refundMethod})`,
    severity: "WARNING",
  }).catch(() => {});

  return newRet;
}

// ----------------- ORDERS & CHECKOUT (Enhanced with Movement Logging) -----------------
export async function createOrder(orderData: Omit<IOrder, "_id" | "orderNumber" | "createdAt">): Promise<IOrder> {
  const { connected } = await getDataSourceStatus();
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `INV-${dateStr}-${randomSuffix}`;

  if (connected) {
    try {
      // Deduct inventory in MongoDB & Log InventoryMovement (SALE)
      for (const item of orderData.items) {
        const prod = await ProductModel.findById(item.productId);
        if (prod) {
          const prevStock = prod.stockQuantity;
          const newStock = Math.max(0, prevStock - item.quantity);
          prod.stockQuantity = newStock;
          await prod.save();

          await recordInventoryMovement({
            productId: prod._id.toString(),
            productName: prod.name,
            barcode: prod.barcode,
            type: "SALE",
            quantityChange: -item.quantity,
            previousStock: prevStock,
            newStock,
            reason: `Retail POS sale: ${orderNumber}`,
            performedBy: orderData.cashierName,
            referenceId: orderNumber,
          });
        }
      }

      const doc = await OrderModel.create({
        ...orderData,
        orderNumber,
      });

      const ordObj: IOrder = {
        _id: doc._id.toString(),
        orderNumber: doc.orderNumber,
        cashierId: doc.cashierId.toString(),
        cashierName: doc.cashierName,
        customerName: doc.customerName,
        customerPhone: doc.customerPhone,
        items: doc.items.map((i) => ({
          productId: i.productId.toString(),
          barcode: i.barcode,
          name: i.name,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
          taxRate: i.taxRate,
          discountPercentage: i.discountPercentage,
          subtotal: i.subtotal,
          taxAmount: i.taxAmount,
          total: i.total,
        })),
        subtotal: doc.subtotal,
        taxTotal: doc.taxTotal,
        discountTotal: doc.discountTotal,
        totalAmount: doc.totalAmount,
        paymentMethod: doc.paymentMethod,
        cashReceived: doc.cashReceived,
        changeGiven: doc.changeGiven,
        status: doc.status,
        createdAt: doc.createdAt,
      };

      const netCash = orderData.paymentMethod === "CASH" ? ordObj.totalAmount : (orderData.cashReceived - orderData.changeGiven);
      if (netCash > 0) {
        await recordCashTransaction({
          cashierId: orderData.cashierId,
          type: "SALE",
          amount: netCash,
          reason: `Cash Sale (${orderNumber})`,
          performedBy: orderData.cashierName,
          referenceId: orderNumber,
        }).catch(() => {});
      }

      await recordAuditLog({
        module: "POS",
        action: "SALE_CREATED",
        userId: orderData.cashierId,
        userName: orderData.cashierName,
        userRole: "CASHIER",
        entityId: orderNumber,
        entityType: "Order",
        details: `Completed sale ${orderNumber} for Rs. ${ordObj.totalAmount.toFixed(2)} (${ordObj.paymentMethod})`,
        severity: "INFO",
      }).catch(() => {});

      return ordObj;
    } catch (err) {
      console.warn("Mongo createOrder fallback:", err);
    }
  }

  // Deduct inventory in Memory & Log Movement
  for (const item of orderData.items) {
    const prod = MEMORY_PRODUCTS.find((p) => p._id === item.productId || p.barcode === item.barcode);
    if (prod) {
      const prevStock = prod.stockQuantity;
      const newStock = Math.max(0, prevStock - item.quantity);
      prod.stockQuantity = newStock;

      await recordInventoryMovement({
        productId: prod._id,
        productName: prod.name,
        barcode: prod.barcode,
        type: "SALE",
        quantityChange: -item.quantity,
        previousStock: prevStock,
        newStock,
        reason: `Retail POS sale: ${orderNumber}`,
        performedBy: orderData.cashierName,
        referenceId: orderNumber,
      });
    }
  }

  const newOrder: IOrder = {
    _id: `ord_${Date.now()}`,
    orderNumber,
    ...orderData,
    createdAt: new Date().toISOString(),
  };
  MEMORY_ORDERS.unshift(newOrder);

  const memNetCash = orderData.paymentMethod === "CASH" ? newOrder.totalAmount : (orderData.cashReceived - orderData.changeGiven);
  if (memNetCash > 0) {
    await recordCashTransaction({
      cashierId: orderData.cashierId,
      type: "SALE",
      amount: memNetCash,
      reason: `Cash Sale (${orderNumber})`,
      performedBy: orderData.cashierName,
      referenceId: orderNumber,
    }).catch(() => {});
  }

  await recordAuditLog({
    module: "POS",
    action: "SALE_CREATED",
    userId: orderData.cashierId,
    userName: orderData.cashierName,
    userRole: "CASHIER",
    entityId: orderNumber,
    entityType: "Order",
    details: `Completed sale ${orderNumber} for Rs. ${newOrder.totalAmount.toFixed(2)} (${newOrder.paymentMethod})`,
    severity: "INFO",
  }).catch(() => {});

  return newOrder;
}

export async function getOrders(limit = 50): Promise<IOrder[]> {
  const { connected } = await getDataSourceStatus();
  if (connected) {
    try {
      const docs = await OrderModel.find().sort({ createdAt: -1 }).limit(limit).lean();
      return docs.map((d) => ({
        _id: d._id.toString(),
        orderNumber: d.orderNumber,
        cashierId: d.cashierId.toString(),
        cashierName: d.cashierName,
        customerName: d.customerName,
        customerPhone: d.customerPhone,
        items: d.items.map((i) => ({
          productId: i.productId.toString(),
          barcode: i.barcode,
          name: i.name,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
          taxRate: i.taxRate,
          discountPercentage: i.discountPercentage,
          subtotal: i.subtotal,
          taxAmount: i.taxAmount,
          total: i.total,
        })),
        subtotal: d.subtotal,
        taxTotal: d.taxTotal,
        discountTotal: d.discountTotal,
        totalAmount: d.totalAmount,
        paymentMethod: d.paymentMethod,
        cashReceived: d.cashReceived,
        changeGiven: d.changeGiven,
        status: d.status,
        createdAt: d.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getOrders fallback:", err);
    }
  }

  return [...MEMORY_ORDERS].slice(0, limit);
}

export async function getOrderById(id: string): Promise<IOrder | null> {
  const { connected } = await getDataSourceStatus();
  const trimmed = (id || "").trim();
  if (!trimmed) return null;

  if (connected) {
    try {
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const orConditions: any[] = [
        { orderNumber: trimmed },
        { orderNumber: { $regex: new RegExp(`^${escaped}$`, "i") } },
      ];
      if (/^[0-9a-fA-F]{24}$/.test(trimmed)) {
        orConditions.unshift({ _id: trimmed });
      }
      if (!trimmed.toUpperCase().startsWith("INV-")) {
        const withInv = `INV-${trimmed}`.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        orConditions.push({ orderNumber: { $regex: new RegExp(`^${withInv}$`, "i") } });
      }

      const d = await OrderModel.findOne({ $or: orConditions }).lean();

      if (d) {
        return {
          _id: d._id.toString(),
          orderNumber: d.orderNumber,
          cashierId: d.cashierId?.toString?.() || "user_cashier",
          cashierName: d.cashierName || "Cashier",
          customerName: d.customerName || "Customer",
          customerPhone: d.customerPhone || "",
          items: (d.items || []).map((i: any) => ({
            productId: i.productId?.toString?.() || "",
            barcode: i.barcode || "",
            name: i.name || "Product",
            unitPrice: Number(i.unitPrice || 0),
            quantity: Number(i.quantity || 1),
            taxRate: Number(i.taxRate || 0),
            discountPercentage: Number(i.discountPercentage || 0),
            subtotal: Number(i.subtotal ?? (Number(i.unitPrice || 0) * Number(i.quantity || 1))),
            taxAmount: Number(i.taxAmount || 0),
            total: Number(i.total ?? (Number(i.unitPrice || 0) * Number(i.quantity || 1))),
          })),
          subtotal: Number(d.subtotal || 0),
          taxTotal: Number(d.taxTotal || 0),
          discountTotal: Number(d.discountTotal || 0),
          totalAmount: Number(d.totalAmount || 0),
          paymentMethod: d.paymentMethod || "CASH",
          cashReceived: Number(d.cashReceived || 0),
          changeGiven: Number(d.changeGiven || 0),
          status: d.status || "COMPLETED",
          createdAt: d.createdAt,
        };
      }
    } catch (err) {
      console.warn("Mongo getOrderById fallback:", err);
    }
  }

  const clean = trimmed.toLowerCase();
  const withInvClean = `inv-${clean}`;
  const found = MEMORY_ORDERS.find((o) => {
    const oNum = (o.orderNumber || "").toLowerCase();
    const oId = (o._id || "").toLowerCase();
    return oNum === clean || oId === clean || oNum === withInvClean;
  });
  return found || null;
}

// ================= PHASE 3 DATA SERVICES =================

// ----------------- AUDIT LOGGING SYSTEM -----------------
export async function recordAuditLog(
  data: Omit<IAuditLog, "_id" | "createdAt">
): Promise<IAuditLog> {
  const { connected } = await getDataSourceStatus();
  const createdAt = new Date().toISOString();

  if (connected) {
    try {
      const doc = await AuditLogModel.create({
        ...data,
        createdAt,
      });
      return {
        _id: doc._id.toString(),
        module: doc.module as AuditModule,
        action: doc.action,
        userId: doc.userId,
        userName: doc.userName,
        userRole: doc.userRole as UserRole,
        entityId: doc.entityId,
        entityType: doc.entityType,
        details: doc.details,
        previousState: doc.previousState,
        newState: doc.newState,
        ipAddress: doc.ipAddress,
        severity: doc.severity as AuditSeverity,
        createdAt: doc.createdAt,
      };
    } catch (err) {
      console.warn("Mongo recordAuditLog fallback:", err);
    }
  }

  const newLog: IAuditLog = {
    _id: `audit_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    ...data,
    createdAt,
  };
  MEMORY_AUDIT_LOGS.unshift(newLog);
  if (MEMORY_AUDIT_LOGS.length > 500) {
    MEMORY_AUDIT_LOGS.pop();
  }
  return newLog;
}

export async function getAuditLogs(filter?: {
  module?: string;
  action?: string;
  userId?: string;
  severity?: string;
  limit?: number;
}): Promise<IAuditLog[]> {
  const { connected } = await getDataSourceStatus();
  const limit = filter?.limit || 100;

  if (connected) {
    try {
      const query: Record<string, any> = {};
      if (filter?.module && filter.module !== "ALL") query.module = filter.module;
      if (filter?.severity && filter.severity !== "ALL") query.severity = filter.severity;
      if (filter?.userId) query.userId = filter.userId;

      const docs = await AuditLogModel.find(query).sort({ createdAt: -1 }).limit(limit).lean();
      return docs.map((d) => ({
        _id: d._id.toString(),
        module: d.module as AuditModule,
        action: d.action,
        userId: d.userId,
        userName: d.userName,
        userRole: d.userRole as UserRole,
        entityId: d.entityId,
        entityType: d.entityType,
        details: d.details,
        previousState: d.previousState,
        newState: d.newState,
        ipAddress: d.ipAddress,
        severity: d.severity as AuditSeverity,
        createdAt: d.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getAuditLogs fallback:", err);
    }
  }

  let list = [...MEMORY_AUDIT_LOGS];
  if (filter?.module && filter.module !== "ALL") {
    list = list.filter((l) => l.module === filter.module);
  }
  if (filter?.severity && filter.severity !== "ALL") {
    list = list.filter((l) => l.severity === filter.severity);
  }
  if (filter?.userId) {
    list = list.filter((l) => l.userId === filter.userId);
  }
  return list.slice(0, limit);
}

// ----------------- CASH DRAWER & SHIFT MANAGEMENT -----------------

export async function getActiveCashShift(cashierId?: string): Promise<ICashShift | null> {
  const { connected } = await getDataSourceStatus();

  if (connected) {
    try {
      const query: Record<string, any> = { status: "OPEN" };
      if (cashierId) query.cashierId = cashierId;
      const d = await CashShiftModel.findOne(query).sort({ startTime: -1 }).lean();
      if (d) {
        return {
          _id: d._id.toString(),
          shiftNumber: d.shiftNumber,
          cashierId: d.cashierId.toString(),
          cashierName: d.cashierName,
          status: d.status,
          startTime: d.startTime,
          endTime: d.endTime,
          startingFloat: d.startingFloat,
          denominations: d.denominations,
          totalCashSales: d.totalCashSales,
          totalCashRefunds: d.totalCashRefunds,
          totalCashIn: d.totalCashIn,
          totalCashOut: d.totalCashOut,
          expectedCash: d.expectedCash,
          actualCash: d.actualCash,
          closingDenominations: d.closingDenominations,
          difference: d.difference,
          closingNotes: d.closingNotes,
          transactions: (d.transactions || []).map((t) => ({
            id: t.id,
            shiftId: t.shiftId,
            type: t.type as CashTxType,
            amount: t.amount,
            reason: t.reason,
            performedBy: t.performedBy,
            referenceId: t.referenceId,
            createdAt: t.createdAt,
          })),
          createdAt: d.createdAt,
        };
      }
    } catch (err) {
      console.warn("Mongo getActiveCashShift fallback:", err);
    }
  }

  const shift = MEMORY_CASH_SHIFTS.find(
    (s) => s.status === "OPEN" && (!cashierId || s.cashierId === cashierId)
  );
  return shift ? JSON.parse(JSON.stringify(shift)) : null;
}

export async function getCashShifts(filter?: {
  cashierId?: string;
  status?: ShiftStatus;
  limit?: number;
}): Promise<ICashShift[]> {
  const { connected } = await getDataSourceStatus();
  const limit = filter?.limit || 50;

  if (connected) {
    try {
      const query: Record<string, any> = {};
      if (filter?.status) query.status = filter.status;
      if (filter?.cashierId) query.cashierId = filter.cashierId;

      const docs = await CashShiftModel.find(query).sort({ startTime: -1 }).limit(limit).lean();
      return docs.map((d) => ({
        _id: d._id.toString(),
        shiftNumber: d.shiftNumber,
        cashierId: d.cashierId.toString(),
        cashierName: d.cashierName,
        status: d.status,
        startTime: d.startTime,
        endTime: d.endTime,
        startingFloat: d.startingFloat,
        denominations: d.denominations,
        totalCashSales: d.totalCashSales,
        totalCashRefunds: d.totalCashRefunds,
        totalCashIn: d.totalCashIn,
        totalCashOut: d.totalCashOut,
        expectedCash: d.expectedCash,
        actualCash: d.actualCash,
        closingDenominations: d.closingDenominations,
        difference: d.difference,
        closingNotes: d.closingNotes,
        transactions: (d.transactions || []).map((t) => ({
          id: t.id,
          shiftId: t.shiftId,
          type: t.type as CashTxType,
          amount: t.amount,
          reason: t.reason,
          performedBy: t.performedBy,
          referenceId: t.referenceId,
          createdAt: t.createdAt,
        })),
        createdAt: d.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getCashShifts fallback:", err);
    }
  }

  let list = [...MEMORY_CASH_SHIFTS];
  if (filter?.status) list = list.filter((s) => s.status === filter.status);
  if (filter?.cashierId) list = list.filter((s) => s.cashierId === filter.cashierId);
  return list.slice(0, limit);
}

export async function getCashShiftById(id: string): Promise<ICashShift | null> {
  const { connected } = await getDataSourceStatus();

  if (connected) {
    try {
      const d = await CashShiftModel.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : undefined }, { shiftNumber: id }],
      }).lean();

      if (d) {
        return {
          _id: d._id.toString(),
          shiftNumber: d.shiftNumber,
          cashierId: d.cashierId.toString(),
          cashierName: d.cashierName,
          status: d.status,
          startTime: d.startTime,
          endTime: d.endTime,
          startingFloat: d.startingFloat,
          denominations: d.denominations,
          totalCashSales: d.totalCashSales,
          totalCashRefunds: d.totalCashRefunds,
          totalCashIn: d.totalCashIn,
          totalCashOut: d.totalCashOut,
          expectedCash: d.expectedCash,
          actualCash: d.actualCash,
          closingDenominations: d.closingDenominations,
          difference: d.difference,
          closingNotes: d.closingNotes,
          transactions: (d.transactions || []).map((t) => ({
            id: t.id,
            shiftId: t.shiftId,
            type: t.type as CashTxType,
            amount: t.amount,
            reason: t.reason,
            performedBy: t.performedBy,
            referenceId: t.referenceId,
            createdAt: t.createdAt,
          })),
          createdAt: d.createdAt,
        };
      }
    } catch (err) {
      console.warn("Mongo getCashShiftById fallback:", err);
    }
  }

  const shift = MEMORY_CASH_SHIFTS.find((s) => s._id === id || s.shiftNumber === id);
  return shift ? JSON.parse(JSON.stringify(shift)) : null;
}

export async function openCashShift(data: {
  cashierId: string;
  cashierName: string;
  startingFloat: number;
  denominations?: ICashDenominations;
}): Promise<ICashShift> {
  const { connected } = await getDataSourceStatus();
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const shiftNumber = `CS-${dateStr}-${randomSuffix}`;
  const now = new Date().toISOString();

  const initialTx: ICashTransaction = {
    id: `tx_${Date.now()}`,
    shiftId: shiftNumber,
    type: "OPENING_FLOAT",
    amount: data.startingFloat,
    reason: "Opening Cash Float",
    performedBy: data.cashierName,
    createdAt: now,
  };

  if (connected) {
    try {
      const doc = await CashShiftModel.create({
        shiftNumber,
        cashierId: data.cashierId,
        cashierName: data.cashierName,
        status: "OPEN",
        startTime: now,
        startingFloat: data.startingFloat,
        denominations: data.denominations,
        totalCashSales: 0,
        totalCashRefunds: 0,
        totalCashIn: 0,
        totalCashOut: 0,
        expectedCash: data.startingFloat,
        transactions: [initialTx],
      });

      await recordAuditLog({
        module: "CASH",
        action: "CASH_SHIFT_OPENED",
        userId: data.cashierId,
        userName: data.cashierName,
        userRole: "CASHIER",
        entityId: shiftNumber,
        entityType: "CashShift",
        details: `Opened cash shift ${shiftNumber} with Rs. ${data.startingFloat.toFixed(2)} float`,
        severity: "INFO",
      });

      return {
        _id: doc._id.toString(),
        shiftNumber: doc.shiftNumber,
        cashierId: doc.cashierId.toString(),
        cashierName: doc.cashierName,
        status: doc.status,
        startTime: doc.startTime,
        startingFloat: doc.startingFloat,
        denominations: doc.denominations,
        totalCashSales: doc.totalCashSales,
        totalCashRefunds: doc.totalCashRefunds,
        totalCashIn: doc.totalCashIn,
        totalCashOut: doc.totalCashOut,
        expectedCash: doc.expectedCash,
        transactions: [initialTx],
        createdAt: doc.createdAt,
      };
    } catch (err) {
      console.warn("Mongo openCashShift fallback:", err);
    }
  }

  const newShift: ICashShift = {
    _id: `cs_${Date.now()}`,
    shiftNumber,
    cashierId: data.cashierId,
    cashierName: data.cashierName,
    status: "OPEN",
    startTime: now,
    startingFloat: data.startingFloat,
    denominations: data.denominations,
    totalCashSales: 0,
    totalCashRefunds: 0,
    totalCashIn: 0,
    totalCashOut: 0,
    expectedCash: data.startingFloat,
    transactions: [initialTx],
    createdAt: now,
  };
  MEMORY_CASH_SHIFTS.unshift(newShift);

  await recordAuditLog({
    module: "CASH",
    action: "CASH_SHIFT_OPENED",
    userId: data.cashierId,
    userName: data.cashierName,
    userRole: "CASHIER",
    entityId: shiftNumber,
    entityType: "CashShift",
    details: `Opened cash shift ${shiftNumber} with Rs. ${data.startingFloat.toFixed(2)} float`,
    severity: "INFO",
  });

  return newShift;
}

export async function recordCashTransaction(data: {
  shiftId?: string;
  cashierId?: string;
  type: CashTxType;
  amount: number;
  reason: string;
  performedBy: string;
  referenceId?: string;
}): Promise<ICashTransaction | null> {
  const { connected } = await getDataSourceStatus();
  const tx: ICashTransaction = {
    id: `tx_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    shiftId: data.shiftId || "",
    type: data.type,
    amount: data.amount,
    reason: data.reason,
    performedBy: data.performedBy,
    referenceId: data.referenceId,
    createdAt: new Date().toISOString(),
  };

  if (connected) {
    try {
      const query: Record<string, any> = { status: "OPEN" };
      if (data.shiftId) {
        const shiftOr: any[] = [{ shiftNumber: data.shiftId }];
        if (/^[0-9a-fA-F]{24}$/.test(data.shiftId)) {
          shiftOr.unshift({ _id: data.shiftId });
        }
        query.$or = shiftOr;
      } else if (data.cashierId) {
        query.cashierId = data.cashierId;
      }

      const shift = await CashShiftModel.findOne(query);
      if (shift) {
        tx.shiftId = shift.shiftNumber;
        if (data.type === "SALE") {
          shift.totalCashSales += data.amount;
          shift.expectedCash += data.amount;
        } else if (data.type === "REFUND") {
          shift.totalCashRefunds += data.amount;
          shift.expectedCash -= data.amount;
        } else if (data.type === "CASH_IN") {
          shift.totalCashIn += data.amount;
          shift.expectedCash += data.amount;
        } else if (data.type === "CASH_OUT") {
          shift.totalCashOut += data.amount;
          shift.expectedCash -= data.amount;
        }
        shift.transactions.push({
          ...tx,
          createdAt: new Date(tx.createdAt),
        });
        await shift.save();
        return tx;
      }
    } catch (err) {
      console.warn("Mongo recordCashTransaction fallback:", err);
    }
  }

  // Memory fallback
  const memShift = MEMORY_CASH_SHIFTS.find(
    (s) =>
      s.status === "OPEN" &&
      (!data.shiftId || s._id === data.shiftId || s.shiftNumber === data.shiftId) &&
      (!data.cashierId || s.cashierId === data.cashierId)
  );

  if (memShift) {
    tx.shiftId = memShift.shiftNumber;
    if (data.type === "SALE") {
      memShift.totalCashSales += data.amount;
      memShift.expectedCash += data.amount;
    } else if (data.type === "REFUND") {
      memShift.totalCashRefunds += data.amount;
      memShift.expectedCash -= data.amount;
    } else if (data.type === "CASH_IN") {
      memShift.totalCashIn += data.amount;
      memShift.expectedCash += data.amount;
    } else if (data.type === "CASH_OUT") {
      memShift.totalCashOut += data.amount;
      memShift.expectedCash -= data.amount;
    }
    memShift.transactions.push(tx);
    return tx;
  }

  return null;
}

export async function closeCashShift(
  shiftId: string,
  data: {
    actualCash: number;
    closingDenominations?: ICashDenominations;
    closingNotes?: string;
    performedBy: string;
  }
): Promise<ICashShift | null> {
  const { connected } = await getDataSourceStatus();
  const endTime = new Date().toISOString();

  if (connected) {
    try {
      const shift = await CashShiftModel.findOne({
        $or: [{ _id: shiftId.match(/^[0-9a-fA-F]{24}$/) ? shiftId : undefined }, { shiftNumber: shiftId }],
      });

      if (shift) {
        const difference = Number((data.actualCash - shift.expectedCash).toFixed(2));
        shift.status = "CLOSED";
        shift.endTime = new Date(endTime);
        shift.actualCash = data.actualCash;
        shift.difference = difference;
        shift.closingDenominations = data.closingDenominations;
        shift.closingNotes = data.closingNotes || "";

        const closeTx: ICashTransaction = {
          id: `tx_${Date.now()}`,
          shiftId: shift.shiftNumber,
          type: "CLOSING",
          amount: data.actualCash,
          reason: `Shift closed. Actual: Rs. ${data.actualCash.toFixed(2)}, Diff: ${difference >= 0 ? "+" : "-"}Rs. ${Math.abs(difference).toFixed(2)}`,
          performedBy: data.performedBy,
          createdAt: endTime,
        };
        shift.transactions.push({
          ...closeTx,
          createdAt: new Date(closeTx.createdAt),
        });
        await shift.save();

        await recordAuditLog({
          module: "CASH",
          action: "CASH_SHIFT_CLOSED",
          userId: shift.cashierId.toString(),
          userName: shift.cashierName,
          userRole: "CASHIER",
          entityId: shift.shiftNumber,
          entityType: "CashShift",
          details: `Closed shift ${shift.shiftNumber}. Expected: Rs. ${shift.expectedCash.toFixed(2)}, Actual: Rs. ${data.actualCash.toFixed(2)}, Variance: ${difference >= 0 ? "" : "-"}Rs. ${Math.abs(difference).toFixed(2)}`,
          severity: Math.abs(difference) > 5 ? "WARNING" : "INFO",
        });

        return {
          _id: shift._id.toString(),
          shiftNumber: shift.shiftNumber,
          cashierId: shift.cashierId.toString(),
          cashierName: shift.cashierName,
          status: shift.status,
          startTime: shift.startTime,
          endTime: shift.endTime,
          startingFloat: shift.startingFloat,
          denominations: shift.denominations,
          totalCashSales: shift.totalCashSales,
          totalCashRefunds: shift.totalCashRefunds,
          totalCashIn: shift.totalCashIn,
          totalCashOut: shift.totalCashOut,
          expectedCash: shift.expectedCash,
          actualCash: shift.actualCash,
          closingDenominations: shift.closingDenominations,
          difference: shift.difference,
          closingNotes: shift.closingNotes,
          transactions: shift.transactions.map((t) => ({
            id: t.id,
            shiftId: t.shiftId,
            type: t.type as CashTxType,
            amount: t.amount,
            reason: t.reason,
            performedBy: t.performedBy,
            referenceId: t.referenceId,
            createdAt: t.createdAt,
          })),
          createdAt: shift.createdAt,
        };
      }
    } catch (err) {
      console.warn("Mongo closeCashShift fallback:", err);
    }
  }

  const memShift = MEMORY_CASH_SHIFTS.find((s) => s._id === shiftId || s.shiftNumber === shiftId);
  if (memShift) {
    const difference = Number((data.actualCash - memShift.expectedCash).toFixed(2));
    memShift.status = "CLOSED";
    memShift.endTime = endTime;
    memShift.actualCash = data.actualCash;
    memShift.difference = difference;
    memShift.closingDenominations = data.closingDenominations;
    memShift.closingNotes = data.closingNotes || "";

    const closeTx: ICashTransaction = {
      id: `tx_${Date.now()}`,
      shiftId: memShift.shiftNumber,
      type: "CLOSING",
      amount: data.actualCash,
      reason: `Shift closed. Actual: Rs. ${data.actualCash.toFixed(2)}, Diff: ${difference >= 0 ? "+" : "-"}Rs. ${Math.abs(difference).toFixed(2)}`,
      performedBy: data.performedBy,
      createdAt: endTime,
    };
    memShift.transactions.push(closeTx);

    await recordAuditLog({
      module: "CASH",
      action: "CASH_SHIFT_CLOSED",
      userId: memShift.cashierId,
      userName: memShift.cashierName,
      userRole: "CASHIER",
      entityId: memShift.shiftNumber,
      entityType: "CashShift",
      details: `Closed shift ${memShift.shiftNumber}. Expected: Rs. ${memShift.expectedCash.toFixed(2)}, Actual: Rs. ${data.actualCash.toFixed(2)}, Variance: ${difference >= 0 ? "" : "-"}Rs. ${Math.abs(difference).toFixed(2)}`,
      severity: Math.abs(difference) > 5 ? "WARNING" : "INFO",
    });

    return memShift;
  }

  return null;
}

// ----------------- EXPENSES MANAGEMENT -----------------

export async function getExpenses(filter?: {
  category?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}): Promise<IExpense[]> {
  const { connected } = await getDataSourceStatus();

  if (connected) {
    try {
      const query: Record<string, any> = {};
      if (filter?.category && filter.category !== "ALL") query.category = filter.category;
      if (filter?.status && filter.status !== "ALL") query.status = filter.status;
      if (filter?.startDate || filter?.endDate) {
        query.expenseDate = {};
        if (filter.startDate) query.expenseDate.$gte = new Date(filter.startDate);
        if (filter.endDate) query.expenseDate.$lte = new Date(filter.endDate);
      }

      const docs = await ExpenseModel.find(query).sort({ expenseDate: -1 }).lean();
      return docs.map((d) => ({
        _id: d._id.toString(),
        expenseNumber: d.expenseNumber,
        category: d.category as ExpenseCategory,
        description: d.description,
        amount: d.amount,
        paymentMethod: d.paymentMethod as ExpensePaymentMethod,
        payee: d.payee,
        referenceNumber: d.referenceNumber,
        expenseDate: d.expenseDate,
        recordedById: d.recordedById.toString(),
        recordedByName: d.recordedByName,
        status: d.status as ExpenseStatus,
        paidFromCashDrawer: d.paidFromCashDrawer,
        notes: d.notes,
        createdAt: d.createdAt,
      }));
    } catch (err) {
      console.warn("Mongo getExpenses fallback:", err);
    }
  }

  let list = [...MEMORY_EXPENSES];
  if (filter?.category && filter.category !== "ALL") {
    list = list.filter((e) => e.category === filter.category);
  }
  if (filter?.status && filter.status !== "ALL") {
    list = list.filter((e) => e.status === filter.status);
  }
  if (filter?.startDate) {
    list = list.filter((e) => new Date(e.expenseDate) >= new Date(filter.startDate!));
  }
  if (filter?.endDate) {
    list = list.filter((e) => new Date(e.expenseDate) <= new Date(filter.endDate!));
  }
  return list.sort((a, b) => new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime());
}

export async function createExpense(
  data: Omit<IExpense, "_id" | "expenseNumber" | "createdAt">
): Promise<IExpense> {
  const { connected } = await getDataSourceStatus();
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const expenseNumber = `EXP-${dateStr}-${randomSuffix}`;
  const createdAt = new Date().toISOString();

  // If marked as paid from cash drawer, record cash out in active drawer
  if (data.paidFromCashDrawer && data.amount > 0) {
    await recordCashTransaction({
      cashierId: data.recordedById,
      type: "CASH_OUT",
      amount: data.amount,
      reason: `Petty cash: ${data.description}`,
      performedBy: data.recordedByName,
      referenceId: expenseNumber,
    }).catch(() => {});
  }

  if (connected) {
    try {
      const doc = await ExpenseModel.create({
        ...data,
        expenseNumber,
        createdAt,
      });

      await recordAuditLog({
        module: "EXPENSE",
        action: "EXPENSE_CREATED",
        userId: data.recordedById,
        userName: data.recordedByName,
        userRole: "ADMIN",
        entityId: expenseNumber,
        entityType: "Expense",
        details: `Recorded expense ${expenseNumber} (Rs. ${data.amount.toFixed(2)} - ${data.category}): ${data.description}`,
        severity: data.paidFromCashDrawer ? "WARNING" : "INFO",
      });

      return {
        _id: doc._id.toString(),
        expenseNumber: doc.expenseNumber,
        category: doc.category as ExpenseCategory,
        description: doc.description,
        amount: doc.amount,
        paymentMethod: doc.paymentMethod as ExpensePaymentMethod,
        payee: doc.payee,
        referenceNumber: doc.referenceNumber,
        expenseDate: doc.expenseDate,
        recordedById: doc.recordedById.toString(),
        recordedByName: doc.recordedByName,
        status: doc.status as ExpenseStatus,
        paidFromCashDrawer: doc.paidFromCashDrawer,
        notes: doc.notes,
        createdAt: doc.createdAt,
      };
    } catch (err) {
      console.warn("Mongo createExpense fallback:", err);
    }
  }

  const newExp: IExpense = {
    _id: `exp_${Date.now()}`,
    expenseNumber,
    ...data,
    createdAt,
  };
  MEMORY_EXPENSES.unshift(newExp);

  await recordAuditLog({
    module: "EXPENSE",
    action: "EXPENSE_CREATED",
    userId: data.recordedById,
    userName: data.recordedByName,
    userRole: "ADMIN",
    entityId: expenseNumber,
    entityType: "Expense",
    details: `Recorded expense ${expenseNumber} (Rs. ${data.amount.toFixed(2)} - ${data.category}): ${data.description}`,
    severity: data.paidFromCashDrawer ? "WARNING" : "INFO",
  });

  return newExp;
}

export async function deleteExpense(id: string): Promise<boolean> {
  const { connected } = await getDataSourceStatus();

  if (connected) {
    try {
      const res = await ExpenseModel.findByIdAndDelete(id);
      if (res) {
        await recordAuditLog({
          module: "EXPENSE",
          action: "EXPENSE_DELETED",
          userId: "user_admin",
          userName: "Administrator",
          userRole: "ADMIN",
          entityId: res.expenseNumber,
          entityType: "Expense",
          details: `Deleted expense record ${res.expenseNumber}`,
          severity: "WARNING",
        });
        return true;
      }
    } catch (err) {
      console.warn("Mongo deleteExpense fallback:", err);
    }
  }

  const idx = MEMORY_EXPENSES.findIndex((e) => e._id === id || e.expenseNumber === id);
  if (idx !== -1) {
    const deleted = MEMORY_EXPENSES.splice(idx, 1)[0];
    await recordAuditLog({
      module: "EXPENSE",
      action: "EXPENSE_DELETED",
      userId: "user_admin",
      userName: "Administrator",
      userRole: "ADMIN",
      entityId: deleted.expenseNumber,
      entityType: "Expense",
      details: `Deleted expense record ${deleted.expenseNumber}`,
      severity: "WARNING",
    });
    return true;
  }
  return false;
}

// ----------------- FINANCIAL REPORTS & ANALYTICS -----------------

export async function getSalesReport(filter?: {
  period?: ReportPeriod;
  startDate?: string;
  endDate?: string;
}) {
  const orders = await getOrders(500);
  const returns = await getReturns(200);

  // Filter by date
  let filteredOrders = orders;
  let filteredReturns = returns;
  const now = new Date();

  if (filter?.period === "TODAY") {
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    filteredOrders = orders.filter((o) => new Date(o.createdAt).getTime() >= startOfToday);
    filteredReturns = returns.filter((r) => new Date(r.createdAt).getTime() >= startOfToday);
  } else if (filter?.period === "YESTERDAY") {
    const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    filteredOrders = orders.filter((o) => {
      const t = new Date(o.createdAt).getTime();
      return t >= startOfYesterday && t < startOfToday;
    });
    filteredReturns = returns.filter((r) => {
      const t = new Date(r.createdAt).getTime();
      return t >= startOfYesterday && t < startOfToday;
    });
  } else if (filter?.period === "LAST_7_DAYS") {
    const sevenDaysAgo = now.getTime() - 7 * 24 * 3600000;
    filteredOrders = orders.filter((o) => new Date(o.createdAt).getTime() >= sevenDaysAgo);
    filteredReturns = returns.filter((r) => new Date(r.createdAt).getTime() >= sevenDaysAgo);
  } else if (filter?.period === "THIS_MONTH") {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    filteredOrders = orders.filter((o) => new Date(o.createdAt).getTime() >= startOfMonth);
    filteredReturns = returns.filter((r) => new Date(r.createdAt).getTime() >= startOfMonth);
  } else if (filter?.startDate || filter?.endDate) {
    if (filter.startDate) {
      filteredOrders = filteredOrders.filter((o) => new Date(o.createdAt) >= new Date(filter.startDate!));
      filteredReturns = filteredReturns.filter((r) => new Date(r.createdAt) >= new Date(filter.startDate!));
    }
    if (filter.endDate) {
      filteredOrders = filteredOrders.filter((o) => new Date(o.createdAt) <= new Date(filter.endDate!));
      filteredReturns = filteredReturns.filter((r) => new Date(r.createdAt) <= new Date(filter.endDate!));
    }
  }

  const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = filteredOrders.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const cashOrders = filteredOrders.filter((o) => o.paymentMethod === "CASH");
  const cardOrders = filteredOrders.filter((o) => o.paymentMethod === "CARD");
  const splitOrders = filteredOrders.filter((o) => o.paymentMethod === "SPLIT");

  const cashTotal = cashOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const cardTotal = cardOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const splitTotal = splitOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const discountTotal = filteredOrders.reduce((sum, o) => sum + (o.discountTotal || 0), 0);
  const taxTotal = filteredOrders.reduce((sum, o) => sum + (o.taxTotal || 0), 0);
  const refundTotal = filteredReturns.reduce((sum, r) => sum + r.totalRefund, 0);
  const netSales = totalRevenue - refundTotal;

  // Item sales breakdown
  const itemMap: Record<string, { name: string; barcode: string; quantity: number; revenue: number }> = {};
  for (const ord of filteredOrders) {
    for (const it of ord.items) {
      if (!itemMap[it.barcode]) {
        itemMap[it.barcode] = { name: it.name, barcode: it.barcode, quantity: 0, revenue: 0 };
      }
      itemMap[it.barcode].quantity += it.quantity;
      itemMap[it.barcode].revenue += it.total;
    }
  }
  const topProducts = Object.values(itemMap).sort((a, b) => b.revenue - a.revenue).slice(0, 8);

  return {
    summary: {
      totalRevenue,
      totalOrders,
      averageOrderValue,
      cashTotal,
      cardTotal,
      splitTotal,
      discountTotal,
      taxTotal,
      refundTotal,
      netSales,
    },
    orders: filteredOrders,
    topProducts,
  };
}

export async function getProfitReport(filter?: {
  period?: ReportPeriod;
  startDate?: string;
  endDate?: string;
}) {
  const salesData = await getSalesReport(filter);
  const expenses = await getExpenses(filter);
  const products = await getProducts();

  // Create product cost lookup map
  const costMap = new Map<string, number>();
  products.forEach((p) => {
    costMap.set(p._id, p.costPrice);
    costMap.set(p.barcode, p.costPrice);
  });

  // Calculate COGS (Cost of Goods Sold)
  let costOfGoodsSold = 0;
  for (const ord of salesData.orders) {
    for (const it of ord.items) {
      const unitCost = costMap.get(it.productId) || costMap.get(it.barcode) || it.unitPrice * 0.65;
      costOfGoodsSold += unitCost * it.quantity;
    }
  }

  const grossSales = salesData.summary.totalRevenue;
  const grossProfit = grossSales - costOfGoodsSold - salesData.summary.refundTotal;
  const grossMarginPercentage = grossSales > 0 ? (grossProfit / grossSales) * 100 : 0;

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossProfit - totalExpenses;
  const netMarginPercentage = grossSales > 0 ? (netProfit / grossSales) * 100 : 0;

  // Category expense breakdown
  const expenseByCategory: Record<string, number> = {};
  for (const exp of expenses) {
    expenseByCategory[exp.category] = (expenseByCategory[exp.category] || 0) + exp.amount;
  }

  return {
    summary: {
      grossSales,
      costOfGoodsSold,
      grossProfit,
      grossMarginPercentage,
      totalExpenses,
      netProfit,
      netMarginPercentage,
    },
    expenseByCategory,
    expenses,
  };
}

export async function getInventoryValuationReport() {
  const products = await getProducts();
  const categories = await getCategories();

  let totalCostValuation = 0;
  let totalRetailValuation = 0;
  let totalStockUnits = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;

  const categoryMap: Record<
    string,
    { name: string; count: number; totalCost: number; totalRetail: number }
  > = {};

  categories.forEach((c) => {
    categoryMap[c._id] = { name: c.name, count: 0, totalCost: 0, totalRetail: 0 };
  });

  for (const p of products) {
    const costVal = p.costPrice * p.stockQuantity;
    const retailVal = p.sellingPrice * p.stockQuantity;

    totalCostValuation += costVal;
    totalRetailValuation += retailVal;
    totalStockUnits += p.stockQuantity;

    if (p.stockQuantity === 0) outOfStockCount++;
    else if (p.stockQuantity <= p.minStockAlert) lowStockCount++;

    if (categoryMap[p.categoryId]) {
      categoryMap[p.categoryId].count++;
      categoryMap[p.categoryId].totalCost += costVal;
      categoryMap[p.categoryId].totalRetail += retailVal;
    }
  }

  const potentialGrossProfit = totalRetailValuation - totalCostValuation;
  const potentialMargin = totalRetailValuation > 0 ? (potentialGrossProfit / totalRetailValuation) * 100 : 0;

  return {
    totalSKUs: products.length,
    totalStockUnits,
    totalCostValuation,
    totalRetailValuation,
    potentialGrossProfit,
    potentialMargin,
    lowStockCount,
    outOfStockCount,
    categoryBreakdown: Object.values(categoryMap),
  };
}

export async function getCashierPerformanceReport(filter?: { period?: ReportPeriod }) {
  const salesData = await getSalesReport(filter);
  const shifts = await getCashShifts({ limit: 100 });

  const cashierMap: Record<
    string,
    {
      cashierId: string;
      cashierName: string;
      totalOrders: number;
      totalRevenue: number;
      averageTicket: number;
      totalShifts: number;
      totalVariance: number;
    }
  > = {};

  for (const ord of salesData.orders) {
    if (!cashierMap[ord.cashierId]) {
      cashierMap[ord.cashierId] = {
        cashierId: ord.cashierId,
        cashierName: ord.cashierName,
        totalOrders: 0,
        totalRevenue: 0,
        averageTicket: 0,
        totalShifts: 0,
        totalVariance: 0,
      };
    }
    cashierMap[ord.cashierId].totalOrders++;
    cashierMap[ord.cashierId].totalRevenue += ord.totalAmount;
  }

  for (const cs of shifts) {
    if (!cashierMap[cs.cashierId]) {
      cashierMap[cs.cashierId] = {
        cashierId: cs.cashierId,
        cashierName: cs.cashierName,
        totalOrders: 0,
        totalRevenue: 0,
        averageTicket: 0,
        totalShifts: 0,
        totalVariance: 0,
      };
    }
    cashierMap[cs.cashierId].totalShifts++;
    cashierMap[cs.cashierId].totalVariance += cs.difference || 0;
  }

  const list = Object.values(cashierMap).map((c) => ({
    ...c,
    averageTicket: c.totalOrders > 0 ? c.totalRevenue / c.totalOrders : 0,
  }));

  return list.sort((a, b) => b.totalRevenue - a.totalRevenue);
}

// ----------------- DASHBOARD STATS (ENHANCED FOR PHASE 3) -----------------
export async function getDashboardStats() {
  const products = await getProducts();
  const orders = await getOrders(100);
  const purchaseOrders = await getPurchaseOrders(50);
  const returns = await getReturns(50);
  const movements = await getInventoryMovements({ limit: 10 });
  const activeShift = await getActiveCashShift();
  const expenses = await getExpenses();
  const auditLogs = await getAuditLogs({ limit: 5 });

  const totalSales = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;
  const lowStockProducts = products.filter((p) => p.stockQuantity <= p.minStockAlert);
  const pendingPOs = purchaseOrders.filter((po) => po.status === "ORDERED" || po.status === "DRAFT");
  const totalRefundAmount = returns.reduce((sum, r) => sum + r.totalRefund, 0);

  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
  const monthExpenses = expenses
    .filter((e) => new Date(e.expenseDate).getTime() >= startOfMonth)
    .reduce((sum, e) => sum + e.amount, 0);

  return {
    totalSales,
    totalOrders,
    totalProducts,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    pendingPOCount: pendingPOs.length,
    totalReturnsCount: returns.length,
    totalRefundAmount,
    recentMovements: movements,
    activeShift: activeShift
      ? {
          shiftNumber: activeShift.shiftNumber,
          cashierName: activeShift.cashierName,
          startingFloat: activeShift.startingFloat,
          expectedCash: activeShift.expectedCash,
          totalSales: activeShift.totalCashSales,
        }
      : null,
    monthExpenses,
    recentAuditLogs: auditLogs,
  };
}

