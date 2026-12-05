# SuperMarket POS — Step-by-Step Operator Manual & Scenario Guide

This guide walks you through every real-world action and scenario you can perform in **SuperMarket POS**.

---

## 🏬 Scenario 1: Fast Cashier Checkout (Keyboard & Scanner)

### Goal: Ring up items for a walk-in customer and print a thermal receipt.

1. **Open the Terminal:**
   - Navigate to `http://localhost:3000/pos`.
2. **Scan or Select Products:**
   - **Using Hardware Barcode Scanner:** Simply scan any item (e.g., scan barcode `890103000001`). The item will immediately be added to the cart and trigger a scanner beep.
   - **Using Manual Keyboard Search:** Press **`F1`**, type `coke` or `890103000001`, and press **`Enter`**.
   - **Using Touch / Mouse:** Click any product card on the left grid (e.g., *Whole Wheat Artisanal Bread* or *Farm Fresh Eggs*).
3. **Adjust Quantities & Discounts (Optional):**
   - Click `+` or `-` to adjust quantity, or type a number directly into the quantity field.
   - To apply an item discount (e.g., 10% off damaged packaging), enter `10` in the **Disc %** box on that item's row.
   - To apply an overall cart discount (e.g., 5% senior discount), enter `5` in the **Overall Discount %** field below the subtotal.
4. **Complete Payment (F2):**
   - Press **`F2`** (or click the green **PAY** button).
   - In the payment modal, select **Cash**.
   - Click a quick bill button (e.g., **$20** or **$50**) or type the cash amount given by the customer.
   - The screen instantly calculates the **Change To Return**.
5. **Print Receipt:**
   - Click **Complete Sale & Print Receipt**.
   - The authentic 80mm thermal receipt will pop up and trigger your printer dialog.
   - The inventory count for each purchased item is automatically decremented in MongoDB.

---

## ⏸️ Scenario 2: Queue Management — Suspending & Resuming Carts

### Goal: A customer forgot their wallet in the car; suspend their cart without losing scanned items to serve the next customer.

1. While the customer's items are in the cart, press **`F4`** (or click **Hold** in the cart header).
2. The cart is cleared, and an indicator appears: `Held (1)`.
3. You can now ring up and checkout the next customer normally.
4. When the first customer returns:
   - Hover over the **`Held`** badge in the cart header.
   - Click the green play icon `▶` next to the suspended cart.
   - All items, quantities, and discounts are restored instantly.

---

## 🏷️ Scenario 3: Adding a New Product & Printing Shelf Labels

### Goal: Add a new shipment of products to the inventory and print a barcode sticker for the shelf.

1. Click **Products** in the top navigation (or visit `/products`).
2. Click the **+ Add Product** button.
3. In the modal:
   - **Barcode:** Click **Auto-Generate** to create a unique 12-digit EAN barcode, or scan the manufacturer barcode from the package.
   - **SKU:** Enter a SKU code (e.g., `DAI-CHEDDAR-200G`).
   - **Product Title:** Enter the item name (e.g., `Aged White Cheddar Cheese 200g`).
   - **Category:** Select a department (e.g., `Dairy & Eggs`).
   - **Unit:** Select `pcs`, `kg`, `pack`, or `bottle`.
   - **Cost & Selling Price:** Enter cost (e.g., `2.50`) and retail price (e.g., `4.25`).
   - **Stock Count & Min Alert:** Set current stock (e.g., `30`) and alert threshold (e.g., `5`).
4. Click **Create Product**. The item is saved to MongoDB.
5. **Print Shelf Tag:**
   - In the product list, click the barcode number next to the product name.
   - A printable shelf tag popup appears with an SVG barcode. Click **Print Label**.

---

## 🗂️ Scenario 4: Department & Tax Management

### Goal: Create a new supermarket category with a specific tax/GST percentage.

1. Navigate to **Categories** (`/categories`).
2. Click **+ Add Category**.
3. Fill in the details:
   - **Category Name:** e.g., `Frozen Foods & Ice Cream`
   - **Code / Prefix:** e.g., `FRZ`
   - **Tax Rate (%):** e.g., `8`
   - **Description:** e.g., `Frozen meals, ice creams, and ice bags`
4. Click **Create**.
5. When assigning products to `Frozen Foods`, the system automatically applies the 8% tax calculation during checkout.

---

## 📜 Scenario 5: Sales Auditing & Receipt Reprinting

### Goal: A customer requests a duplicate copy of an earlier receipt.

1. Click **Sales & Receipts** (`/orders`).
2. Use the search bar to locate the transaction by **Invoice #** (e.g., `INV-20261014-XXXX`), customer name, or cashier name.
3. Click the **Receipt** button on that row.
4. The full 80mm thermal receipt is displayed. Click **Print Receipt** to reprint.

---

## 🔀 Scenario 6: Role Switching & Permission Testing

### Goal: Test what a Cashier, Inventory Manager, and Store Admin can see.

1. In the top navigation bar, locate the **Role Badge** (e.g., `CASHIER`).
2. Click the badge to open the demo role switcher:
   - **Cashier (`cashier`):** POS Terminal, Sales, Returns, and Cash Drawer.
   - **Manager (`manager`):** Unlocks Products, Categories, Procurement, Inventory, Expenses, and Reports.
   - **Admin (`admin`):** Full administrative control, including System Audit Logs.

---

## 💵 Scenario 7: Cash Drawer Shift Management & Z-Reports

### Goal: Open a cashier shift with a starting float, record change drops, and perform end-of-day drawer reconciliation with a printed Z-Report.

1. Navigate to **Drawer** (`/cash-drawer`).
2. If the drawer is currently closed, click **Open Cash Shift**.
3. Use the denominations breakdown to enter your starting float (e.g., $200 with bill counts). Click **Confirm & Open Shift**.
4. During the shift:
   - Cash sales completed in the POS automatically increase **Cash Sales** and **Expected In Drawer**.
   - Customer returns refunded in cash automatically decrease **Expected In Drawer**.
   - Click **Cash-In** to record a $50 coin roll replenishment.
   - Click **Cash-Out** to record a midday safe drop or petty cash withdrawal.
5. At the end of the shift:
   - Click **Close Shift & Z-Report**.
   - Enter your actual counted cash. The system automatically computes the discrepancy variance (Exact, Short, or Over).
   - Click **Finalize & Print Z-Report** to preview and print the authentic 80mm thermal shift closure slip.

---

## 🧾 Scenario 8: Recording Operating Expenses & Petty Cash

### Goal: Record store utility bills, packaging supplies, and petty cash expenses deducted directly from the cash drawer.

1. Navigate to **Expenses** (`/expenses`).
2. Review monthly and daily expense KPIs.
3. Click **Record New Expense**.
4. Select category (e.g., `SUPPLIES`), enter description (e.g., `Checkout grocery bags 5,000 count`), amount (e.g., `$110`), and payee.
5. To deduct the funds immediately from the active cashier drawer, toggle **Deduct directly from active Cash Drawer**.
6. Click **Save Expense**. The expense is recorded and immediately reflected in the cash drawer ledger and audit trail.

---

## 📈 Scenario 9: Financial Analytics & COGS Profit Margins

### Goal: Analyze gross profit margins, cost of goods sold, and cashier sales performance.

1. Navigate to **Reports** (`/reports`).
2. Select your reporting period (Today, Yesterday, Last 7 Days, This Month, All Time).
3. Switch between the 4 dedicated tabs:
   - **Sales & Revenue:** Review Gross Sales, Net Sales, Average Order Value, and tender distribution (Cash vs Card vs Split).
   - **Profit & Margins (COGS):** Inspect your wholesale merchandise cost, gross trading profit, operating expenses, and net store profit.
   - **Inventory Valuation:** Check total catalog valuation at wholesale cost vs retail selling price, and potential gross profit.
   - **Cashier Performance:** Evaluate orders processed, total revenue collected, and drawer balancing variance per cashier.
4. Click **Export CSV** to download spreadsheet reports or **Print Report** for formatted printouts.

---

## 🛡️ Scenario 10: System Security & Audit Trail Inspection

### Goal: Investigate cashier events, stock adjustments, and administrative price modifications.

1. Navigate to **Audits** (`/audit-logs`).
2. Filter by module (e.g., `CASH`, `POS`, `EXPENSE`) or severity (`WARNING`, `CRITICAL`).
3. Search for specific invoices, users, or entity IDs.
4. Click the **Eye icon** on any row to open the **Audit Event Inspector** and examine the operator details, IP address, and timestamp.

---

## 🖨️ Hardware Setup Instructions

### 1. Barcode Scanners (USB / Bluetooth)
- Any standard barcode scanner operating in **HID Keyboard Emulation Mode** (default factory setting for 99% of scanners) works out of the box.
- Ensure the scanner is set to send an `Enter` suffix (CR/LF) after scanning.

### 2. Thermal Receipt Printers (80mm / 58mm)
- **Windows Setup:** Install the manufacturer printer driver (EPSON TM-T88, Xprinter XP-58/80, POS-80, Star TSP, etc.).
- In your browser's Print Dialog:
  - **Destination:** Select your thermal printer.
  - **Paper size:** Select `80mm x 297mm` or `Roll Paper 80mm` (or 58mm).
  - **Margins:** Set to **None**.
  - **Headers and footers:** **Uncheck** (disable date/URL headers).
