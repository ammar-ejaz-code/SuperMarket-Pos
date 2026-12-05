# SuperMarket POS — Phase 1 Documentation & User Guide

Welcome to **SuperMarket POS**, a modern, high-speed retail Point of Sale and inventory terminal built with **Next.js (App Router)**, **Tailwind CSS**, and **MongoDB**.

---

## 🚀 Quick Start

### 1. Development Server
The application is pre-configured and runs locally at:
```bash
npm run dev
# Running at: http://localhost:3000 (auto-redirects to /pos)
```

### 2. Database Connection
- **Configured in:** `.env.local`
- **URI:** `MONGODB_URI=mongodb://127.0.0.1:27017/supermarket_pos`
- **Auto-Seeding & Resilience:** The system automatically seeds default supermarket categories, products with realistic barcodes, and default role accounts directly into MongoDB. If MongoDB is offline, it seamlessly falls back to an in-memory replica so billing never stops.

---

## 🔐 1. Authentication & Role-Based Access Control (RBAC)

The system supports 3 distinct user roles with strict permission boundaries:

| Role | Username | Password | Access & Capabilities |
| :--- | :--- | :--- | :--- |
| **Cashier** | `cashier` | `cashier123` | High-speed POS billing, scanning, checkout, and receipt reprinting. |
| **Manager** | `manager` | `manager123` | POS terminal + Product inventory, category tax configurations, and stock alerts. |
| **Admin** | `admin` | `admin123` | Full system access: Staff, products, categories, sales reports, and system settings. |

> **Quick Switcher:** In the top navigation bar, click the role badge (e.g., `CASHIER`, `ADMIN`) to instantly test different profiles without manual logout.

---

## 🛒 2. POS Terminal (`/pos`)

Designed for speed, high-volume transactions, touchscreens, and mouse-free operation.

### Key Capabilities:
- **Fast Product Catalog & Quick-Pick Grid:** Browse items by category chips (*All, Beverages, Bakery, Dairy, Snacks, Produce, Household*) or click item cards to instantly add them to the cart.
- **Stock Warnings:** Product cards display live stock counts and visually flag low stock or out-of-stock items.
- **Cart Management:**
  - Real-time line item calculations (`Subtotal = Quantity × Price - Item Discount + Tax`).
  - Quantity adjusters (`+`, `-`, direct number input).
  - Individual item discount percentage overrides.
  - Overall cart-level discount percentage input.
  - Optional customer name and phone logging for loyalty and invoices.
- **Hold & Suspend Cart Queues (F4):**
  - If a customer needs to fetch another item or forgot a card, click **Hold (F4)**.
  - The cart is moved to the **Held Queue**, allowing the cashier to serve the next customer immediately.
  - Click on any held cart to restore it instantly with all items preserved.

---

## ⚡ 3. Hardware & USB Barcode Scanner Integration

### How it Works:
- **Plug & Play:** Handheld USB and Bluetooth barcode scanners act as rapid keyboard input devices (HID).
- **Stream Buffer Listener (`useBarcodeScanner`):** Detects consecutive keystrokes arriving faster than human typing (<50ms intervals) terminating with `Enter`.
- **Global Capture:** Scans are captured directly into the active cart without requiring the cashier to click into an input box.
- **Audio Feedback (`sound.ts`):** 
  - Synthesizes a high-pitch supermarket checkout scanner beep on successful scans.
  - Emits a low buzz alert if a barcode is unrecognized or out of stock.
- **Sample Barcodes to Test:**
  - `890103000001` — Coca-Cola Classic 500ml ($1.99)
  - `890103000002` — Pure Natural Spring Water 1L ($0.99)
  - `890103000003` — Whole Wheat Artisanal Bread 400g ($2.75)
  - `890103000004` — Fresh Whole Milk 1L ($2.49)
  - `890103000005` — Farm Fresh Grade-A Eggs 12 Pack ($3.49)
  - `890103000006` — Classic Salted Potato Chips 150g ($1.85)
  - `890103000007` — Organic Cavendish Bananas ($1.49/kg)

---

## 💳 4. Checkout & Payment Modal

- Triggered with **`PAY [F2]`** or clicking the large payment button.
- **Payment Methods:**
  - **Cash:** Includes quick bill denomination chips (`$10`, `$20`, `$50`, `$100`, `Exact`) and real-time **Change Due** calculation.
  - **Card / POS Terminal:** For credit/debit card swipe machines.
  - **Split / UPI:** For split tender or QR code mobile payments.
- **Stock Auto-Deduction:** Finalizing a sale atomically decrements the quantity from MongoDB and records the invoice.

---

## 🧾 5. Thermal Receipts & Printing (`80mm / 58mm`)

- **Print Preview Modal:** Automatically presents the receipt upon sale completion.
- **Thermal Printer Optimization:**
  - Features `@media print` CSS specifically formatted for standard **80mm** (or 58mm) thermal receipt rolls.
  - Hides headers, sidebars, navigation, and background artifacts during print.
  - Generates SVG barcode of the invoice number (`INV-YYYYMMDD-XXXX`) for return and refund lookups.
  - Displays store branding, cashier details, tax breakdown, tender amount, and change returned.

---

## 📦 6. Product Inventory Management (`/products`)

- **Full Catalog Grid:** Search by name, SKU, or barcode; filter by category.
- **Product Creation & Editing:**
  - Auto-generate barcodes with 1-click or enter manufacturer barcodes.
  - Configure Cost Price, Selling Price, and profit margins.
  - Assign category, unit (`pcs`, `kg`, `pack`, `bottle`), and tax rate.
  - Set minimum stock alert thresholds.
- **Printable Shelf Tags:** Click any barcode in the catalog to preview and print a shelf barcode tag.

---

## 🗂️ 7. Department Categories (`/categories`)

- Create and manage store departments (Beverages, Bakery, Dairy, Snacks, Produce, Household).
- Assign category codes (e.g., `BEV`, `BAK`) and default tax / GST rates.

---

## 📊 8. Dashboard & Shift Reports (`/dashboard`)

- **Gross Revenue:** Real-time total sales calculation.
- **Transaction Count:** Total receipts generated.
- **Catalog Size:** Active SKU count.
- **Low Stock Radar:** Highlights items that have dropped below their minimum alert threshold.

---

## 💰 9. Cash Drawer & Shift Management (`/cash-drawer`)

- **Shift Lifecycle:**
  - **Open Shift:** Define starting cash float with quick bill denominations breakdown ($100, $50, $20, $10, $5, $1, coins).
  - **Live Cash Balance Tracking:** `Expected Cash = Float + Cash Sales - Cash Refunds + Pay-Ins - Pay-Outs`.
  - **Cash-In (Deposit):** Cash injections for change replenishment and coin rolls.
  - **Cash-Out (Pay-Out):** Midday safe drops and petty cash withdrawals.
  - **Close Shift & Z-Report:** Reconcile counted cash against expected balance; automatically calculates variance (`Exact`, `Over`, `Short`) and formats a printable 80mm Z-Report slip.

---

## 💸 10. Operating Expenses Management (`/expenses`)

- Track supermarket store outflows across 8 departments: `UTILITIES`, `RENT`, `SUPPLIES`, `MAINTENANCE`, `SALARIES`, `MARKETING`, `PETTY_CASH`, `MISC`.
- **Cash Drawer Integration:** Check "Deduct directly from active cash drawer" to automatically record a petty cash outflow in the current cashier's drawer session.
- Real-time KPIs: Monthly Spend, Today's Spend, Drawer Outflow Totals.

---

## 📊 11. Financial Reports & Analytics (`/reports`)

- **Sales & Revenue:** Daily, weekly, monthly trends; Gross/Net revenue, AOV, tender distribution (Cash vs Card vs Split), top-selling SKUs.
- **Profit & Margins (COGS):** Wholesale cost of goods sold (COGS) subtraction, gross trading profit, gross margin %, operating expenses, and net bottom-line store profit.
- **Inventory Valuation:** Total inventory valuation at cost vs retail price, potential gross margins, low stock and stockout alerts.
- **Cashier Performance:** Transaction velocity, revenue per cashier, average ticket, and drawer reconciliation variances.
- **Exporting:** 1-Click CSV export and printable formatted report view.

---

## 🛡️ 12. System Audit Logs & Activity Trail (`/audit-logs`)

- Immutable event log capturing all critical store operations:
  - Cash drawer shift openings, transactions, and closures.
  - POS sales and customer returns.
  - Operating expenses created and deleted.
  - Stock adjustments and inventory movements.
- Filter by module (`POS`, `CASH`, `EXPENSE`, `INVENTORY`, `PURCHASE`, `RETURNS`, `SYSTEM`), severity (`INFO`, `WARNING`, `CRITICAL`), and search query.
- Deep Event Inspector modal with timestamp, operator, and entity details.

---

## ⌨️ Keyboard Shortcuts Cheatsheet

| Key | Action |
| :--- | :--- |
| **`F1`** | Focus barcode & product search bar |
| **`F2`** | Open Payment & Checkout Modal |
| **`F4`** | Suspend / Put current cart on Hold |
| **`Enter`** | Add scanned barcode / Complete payment |
| **`Esc`** | Close modal / Cancel popup |

---

## 📡 API Reference Summary

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/auth/login` | `POST` | Authenticate with username and password, returns JWT session cookie |
| `/api/auth/logout` | `POST` | Invalidate and clear session cookie |
| `/api/auth/me` | `GET` | Get current logged-in user profile |
| `/api/products` | `GET`, `POST` | List products (with search/cat filter) or create product |
| `/api/products/[id]` | `PUT`, `DELETE` | Update product or soft-delete product |
| `/api/products/barcode/[code]` | `GET` | Instant barcode lookup for hardware scanner |
| `/api/categories` | `GET`, `POST` | List or create product departments |
| `/api/categories/[id]` | `PUT`, `DELETE` | Update or delete category |
| `/api/orders` | `GET`, `POST` | List sales history or process checkout transaction |
| `/api/orders/[id]` | `GET` | Fetch single order details for receipt reprint |
| `/api/suppliers` | `GET`, `POST` | List and create wholesale merchandise vendors |
| `/api/purchase-orders` | `GET`, `POST` | Manage purchase orders and shipment receiving |
| `/api/inventory/movements` | `GET` | Stock ledger and movement history |
| `/api/inventory/adjust` | `POST` | Manual stock adjustments (damage/waste) |
| `/api/returns` | `GET`, `POST` | Process customer item returns and refunds |
| `/api/cash-drawer` | `GET`, `POST` | Cash drawer shifts, floats, cash-in/out, and Z-report closures |
| `/api/expenses` | `GET`, `POST`, `DELETE` | Supermarket operating expenses and petty cash ledger |
| `/api/reports` | `GET` | Sales velocity, P&L profit margins, inventory valuation |
| `/api/audit-logs` | `GET`, `POST` | Immutable audit trail and security event logs |
| `/api/stats` | `GET` | Dashboard sales totals, order counts, and stock alerts |
| `/api/system/status` | `GET` | Check MongoDB connection status and fallback mode |

