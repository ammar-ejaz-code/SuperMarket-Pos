"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  Wallet,
  Package,
  Users,
  Calendar,
  Download,
  Printer,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Percent,
  Layers,
  ShoppingBag,
  CreditCard,
  Banknote,
  Receipt,
  PieChart,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import { ReportPeriod } from "@/types";

export default function ReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>("THIS_MONTH");
  const [activeTab, setActiveTab] = useState<"sales" | "profit" | "inventory" | "cashiers">("sales");
  const [isLoading, setIsLoading] = useState(true);

  // Data states
  const [salesData, setSalesData] = useState<any>(null);
  const [profitData, setProfitData] = useState<any>(null);
  const [inventoryData, setInventoryData] = useState<any>(null);
  const [cashierData, setCashierData] = useState<any[]>([]);

  const loadReportData = async () => {
    setIsLoading(true);
    try {
      const [salesRes, profitRes, invRes, cashiersRes] = await Promise.all([
        fetch(`/api/reports?type=sales&period=${period}`),
        fetch(`/api/reports?type=profit&period=${period}`),
        fetch(`/api/reports?type=inventory`),
        fetch(`/api/reports?type=cashiers&period=${period}`),
      ]);

      const sData = await salesRes.json();
      const pData = await profitRes.json();
      const iData = await invRes.json();
      const cData = await cashiersRes.json();

      if (sData.report) setSalesData(sData.report);
      if (pData.report) setProfitData(pData.report);
      if (iData.report) setInventoryData(iData.report);
      if (cData.report) setCashierData(cData.report);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, [period]);

  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";

    if (activeTab === "sales" && salesData) {
      csvContent += "Metric,Value\n";
      csvContent += `Gross Revenue,Rs. ${salesData.summary.totalRevenue.toFixed(2)}\n`;
      csvContent += `Net Sales,Rs. ${salesData.summary.netSales.toFixed(2)}\n`;
      csvContent += `Total Orders,${salesData.summary.totalOrders}\n`;
      csvContent += `Average Order Value,Rs. ${salesData.summary.averageOrderValue.toFixed(2)}\n`;
      csvContent += `Cash Sales,Rs. ${salesData.summary.cashTotal.toFixed(2)}\n`;
      csvContent += `Card Sales,Rs. ${salesData.summary.cardTotal.toFixed(2)}\n`;
      csvContent += `Discounts Total,Rs. ${salesData.summary.discountTotal.toFixed(2)}\n`;
      csvContent += `Refunds Total,Rs. ${salesData.summary.refundTotal.toFixed(2)}\n\n`;

      csvContent += "Top Products,Barcode,Units Sold,Revenue\n";
      salesData.topProducts.forEach((p: any) => {
        csvContent += `"${p.name}",${p.barcode},${p.quantity},Rs. ${p.revenue.toFixed(2)}\n`;
      });
    } else if (activeTab === "profit" && profitData) {
      csvContent += "Metric,Value\n";
      csvContent += `Gross Sales,Rs. ${profitData.summary.grossSales.toFixed(2)}\n`;
      csvContent += `Cost of Goods Sold (COGS),Rs. ${profitData.summary.costOfGoodsSold.toFixed(2)}\n`;
      csvContent += `Gross Profit,Rs. ${profitData.summary.grossProfit.toFixed(2)}\n`;
      csvContent += `Gross Margin %,${profitData.summary.grossMarginPercentage.toFixed(2)}%\n`;
      csvContent += `Operating Expenses,Rs. ${profitData.summary.totalExpenses.toFixed(2)}\n`;
      csvContent += `Net Bottom-line Profit,Rs. ${profitData.summary.netProfit.toFixed(2)}\n`;
      csvContent += `Net Margin %,${profitData.summary.netMarginPercentage.toFixed(2)}%\n`;
    } else if (activeTab === "inventory" && inventoryData) {
      csvContent += "Metric,Value\n";
      csvContent += `Total SKUs,${inventoryData.totalSKUs}\n`;
      csvContent += `Total Units in Stock,${inventoryData.totalStockUnits}\n`;
      csvContent += `Valuation at Cost,Rs. ${inventoryData.totalCostValuation.toFixed(2)}\n`;
      csvContent += `Valuation at Retail,Rs. ${inventoryData.totalRetailValuation.toFixed(2)}\n`;
      csvContent += `Potential Profit,Rs. ${inventoryData.potentialGrossProfit.toFixed(2)}\n\n`;

      csvContent += "Category,Item Count,Cost Value,Retail Value\n";
      inventoryData.categoryBreakdown.forEach((c: any) => {
        csvContent += `"${c.name}",${c.count},Rs. ${c.totalCost.toFixed(2)},Rs. ${c.totalRetail.toFixed(2)}\n`;
      });
    } else if (activeTab === "cashiers" && cashierData) {
      csvContent += "Cashier,Orders,Total Revenue,Avg Ticket,Shifts,Variance\n";
      cashierData.forEach((c: any) => {
        csvContent += `"${c.cashierName}",${c.totalOrders},Rs. ${c.totalRevenue.toFixed(2)},Rs. ${c.averageTicket.toFixed(2)},${c.totalShifts},Rs. ${c.totalVariance.toFixed(2)}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SuperMarket_Report_${activeTab}_${period}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <BarChart3 className="size-6 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2 text-balance">
              Financial Reports & Analytics
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                Phase 3
              </span>
            </h1>
            <p className="text-xs text-slate-400 text-pretty">
              Sales velocity, COGS profit margins, inventory valuation, and cashier performance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadReportData}
            disabled={isLoading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin text-cyan-400" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            <Download className="size-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs shadow-md transition-colors"
          >
            <Printer className="size-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Period Selector Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/60 p-2 rounded-2xl border border-slate-800">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "sales", label: "Sales & Revenue", icon: TrendingUp },
            { id: "profit", label: "Profit & Margins (COGS)", icon: Wallet },
            { id: "inventory", label: "Inventory Valuation", icon: Package },
            { id: "cashiers", label: "Cashier Performance", icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                  isActive
                    ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Period Pills */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { id: "TODAY", label: "Today" },
            { id: "YESTERDAY", label: "Yesterday" },
            { id: "LAST_7_DAYS", label: "7 Days" },
            { id: "THIS_MONTH", label: "This Month" },
            { id: "ALL_TIME", label: "All Time" },
          ].map((p) => {
            const isSelected = period === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id as ReportPeriod)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition-all ${
                  isSelected
                    ? "bg-slate-800 text-cyan-400 border border-cyan-500/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= TAB 1: SALES & REVENUE REPORT ================= */}
      {activeTab === "sales" && salesData && (
        <div className="space-y-6">
          
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Gross Revenue
              </span>
              <span className="text-2xl font-black text-white">
                Rs. {salesData.summary.totalRevenue.toFixed(2)}
              </span>
              <span className="block text-[10px] text-emerald-400 mt-1 font-semibold">
                {salesData.summary.totalOrders} total completed orders
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Net Sales (After Refunds)
              </span>
              <span className="text-2xl font-black text-emerald-400">
                Rs. {salesData.summary.netSales.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">
                -Rs. {salesData.summary.refundTotal.toFixed(2)} refunds deducted
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Average Ticket Size (AOV)
              </span>
              <span className="text-2xl font-black text-cyan-400">
                Rs. {salesData.summary.averageOrderValue.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Average per customer basket</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Tax Collected
              </span>
              <span className="text-2xl font-black text-blue-400">
                Rs. {salesData.summary.taxTotal.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">
                Discounts: Rs. {salesData.summary.discountTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Tender Distribution & Top Selling Items */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Tender Method Distribution Card */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-cyan-400" />
                  <span>Payment Tender Breakdown</span>
                </h3>
              </div>

              <div className="space-y-4">
                {[
                  {
                    name: "Cash Tender",
                    amount: salesData.summary.cashTotal,
                    color: "bg-emerald-500",
                    textColor: "text-emerald-400",
                    icon: Banknote,
                  },
                  {
                    name: "Card Terminal",
                    amount: salesData.summary.cardTotal,
                    color: "bg-blue-500",
                    textColor: "text-blue-400",
                    icon: CreditCard,
                  },
                  {
                    name: "Split / UPI",
                    amount: salesData.summary.splitTotal,
                    color: "bg-indigo-500",
                    textColor: "text-indigo-400",
                    icon: Wallet,
                  },
                ].map((item) => {
                  const percent = salesData.summary.totalRevenue > 0
                    ? ((item.amount / salesData.summary.totalRevenue) * 100).toFixed(1)
                    : "0";
                  const Icon = item.icon;
                  return (
                    <div key={item.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-slate-300">
                          <Icon className={`w-3.5 h-3.5 ${item.textColor}`} />
                          {item.name}
                        </span>
                        <div className="text-right">
                          <span className="font-mono font-bold text-white">Rs. {item.amount.toFixed(2)}</span>
                          <span className="text-[10px] text-slate-400 ml-1.5">({percent}%)</span>
                        </div>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full ${item.color} rounded-full transition-all duration-500`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Selling Products Leaderboard */}
            <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-cyan-400" />
                  <span>Top Performing SKUs by Revenue</span>
                </h3>
                <span className="text-xs text-slate-400">Ranked by sales volume</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      <th className="py-2.5 px-3">Rank</th>
                      <th className="py-2.5 px-3">Product Name</th>
                      <th className="py-2.5 px-3 text-center">Barcode</th>
                      <th className="py-2.5 px-3 text-center">Units Sold</th>
                      <th className="py-2.5 px-3 text-right">Total Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {salesData.topProducts.map((p: any, idx: number) => (
                      <tr key={p.barcode} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-slate-400">#{idx + 1}</td>
                        <td className="py-2.5 px-3 font-semibold text-white">{p.name}</td>
                        <td className="py-2.5 px-3 text-center font-mono text-[10px] text-slate-400">{p.barcode}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-cyan-400">{p.quantity} pcs</td>
                        <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-400">Rs. {p.revenue.toFixed(2)}</td>
                      </tr>
                    ))}
                    {salesData.topProducts.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                          No sales recorded in this period.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: PROFIT & MARGINS (COGS) REPORT ================= */}
      {activeTab === "profit" && profitData && (
        <div className="space-y-6">
          
          {/* Profit Summary Waterfall Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Gross Sales Revenue
              </span>
              <span className="text-2xl font-black text-white">
                Rs. {profitData.summary.grossSales.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Total customer invoices</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-rose-400 mb-1">
                - Cost of Goods Sold (COGS)
              </span>
              <span className="text-2xl font-black text-rose-400">
                -Rs. {profitData.summary.costOfGoodsSold.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Supplier wholesale cost</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-emerald-900/40 shadow-xl bg-gradient-to-tr from-emerald-950/40 to-slate-900">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
                Gross Profit (Margin: {profitData.summary.grossMarginPercentage.toFixed(1)}%)
              </span>
              <span className="text-2xl font-black text-emerald-400">
                Rs. {profitData.summary.grossProfit.toFixed(2)}
              </span>
              <span className="block text-[10px] text-emerald-400/80 mt-1">Before store expenses</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-cyan-900/40 shadow-xl bg-gradient-to-tr from-cyan-950/40 to-slate-900">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 mb-1">
                Net Bottom-Line Profit
              </span>
              <span className="text-2xl font-black text-cyan-400">
                Rs. {profitData.summary.netProfit.toFixed(2)}
              </span>
              <span className="block text-[10px] text-cyan-400/80 mt-1">
                Net Margin: {profitData.summary.netMarginPercentage.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Profit Waterfall Visualization & Expenses Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Waterfall Card */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-white">Profit & Loss (P&L) Statement Breakdown</h3>
                <p className="text-xs text-slate-400">Step-by-step margin reconciliation for this period</p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-800">
                  <span className="font-semibold text-white">1. Gross Retail Invoices:</span>
                  <span className="font-mono font-bold text-white">Rs. {profitData.summary.grossSales.toFixed(2)}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800 text-rose-400">
                  <span>2. Less: Cost of Goods Sold (Supplier Wholesale):</span>
                  <span className="font-mono font-bold">-Rs. {profitData.summary.costOfGoodsSold.toFixed(2)}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800 font-bold text-emerald-400">
                  <span>3. = Gross Trading Profit:</span>
                  <span className="font-mono">Rs. {profitData.summary.grossProfit.toFixed(2)}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800 text-amber-400">
                  <span>4. Less: Operating Expenses (Utilities, Rent, Bags):</span>
                  <span className="font-mono font-bold">-Rs. {profitData.summary.totalExpenses.toFixed(2)}</span>
                </div>

                <div className="flex justify-between py-3 rounded-xl bg-slate-950 px-3 font-black text-sm text-cyan-400 border border-cyan-500/20">
                  <span>5. = NET STORE PROFIT:</span>
                  <span className="font-mono">Rs. {profitData.summary.netProfit.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Operating Expenses Breakdown */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="font-bold text-sm text-white">Operating Expenses Deducted</h3>
                <p className="text-xs text-slate-400">Breakdown of store outflows by department</p>
              </div>

              <div className="space-y-3">
                {Object.entries(profitData.expenseByCategory).map(([cat, amt]) => {
                  const numAmt = amt as number;
                  const pct = profitData.summary.totalExpenses > 0
                    ? ((numAmt / profitData.summary.totalExpenses) * 100).toFixed(1)
                    : "0";
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-300">{cat}</span>
                        <span className="font-mono text-white font-bold">Rs. {numAmt.toFixed(2)} ({pct}%)</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}

                {Object.keys(profitData.expenseByCategory).length === 0 && (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No operating expenses recorded in this period.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: INVENTORY VALUATION REPORT ================= */}
      {activeTab === "inventory" && inventoryData && (
        <div className="space-y-6">
          
          {/* Valuation KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Total Stock Units
              </span>
              <span className="text-2xl font-black text-white">
                {inventoryData.totalStockUnits.toLocaleString()} Pcs
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Across {inventoryData.totalSKUs} unique SKUs</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Stock Value at Cost
              </span>
              <span className="text-2xl font-black text-amber-400">
                Rs. {inventoryData.totalCostValuation.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Total wholesale asset value</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Stock Value at Retail
              </span>
              <span className="text-2xl font-black text-emerald-400">
                Rs. {inventoryData.totalRetailValuation.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Expected consumer sales value</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Potential Gross Profit
              </span>
              <span className="text-2xl font-black text-cyan-400">
                Rs. {inventoryData.potentialGrossProfit.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">
                Overall Margin: {inventoryData.potentialMargin.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Department Breakdown Table */}
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-white">Category & Department Inventory Valuation</h3>
                <p className="text-xs text-slate-400">Inventory assets grouped by supermarket department</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20 font-bold">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  {inventoryData.lowStockCount} Low Stock
                </span>
                <span className="flex items-center gap-1.5 text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-lg border border-rose-500/20 font-bold">
                  {inventoryData.outOfStockCount} Out of Stock
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4">Department / Category</th>
                    <th className="py-3 px-4 text-center">Active Products</th>
                    <th className="py-3 px-4 text-right">Cost Valuation (PKR)</th>
                    <th className="py-3 px-4 text-right">Retail Valuation (PKR)</th>
                    <th className="py-3 px-4 text-right">Potential Gross Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {inventoryData.categoryBreakdown.map((cat: any) => {
                    const profit = cat.totalRetail - cat.totalCost;
                    return (
                      <tr key={cat.name} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4 font-bold text-white">{cat.name}</td>
                        <td className="py-3 px-4 text-center font-bold text-cyan-400">{cat.count} SKUs</td>
                        <td className="py-3 px-4 text-right font-mono text-slate-300">Rs. {cat.totalCost.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-white">Rs. {cat.totalRetail.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono font-black text-emerald-400">Rs. {profit.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: CASHIER PERFORMANCE REPORT ================= */}
      {activeTab === "cashiers" && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-slate-800">
              <h3 className="font-bold text-sm text-white">Cashier Staff Performance & Accuracy</h3>
              <p className="text-xs text-slate-400">Total orders processed, revenue collected, and drawer reconciliation variances</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-3 px-4">Cashier Name</th>
                    <th className="py-3 px-4 text-center">Orders Processed</th>
                    <th className="py-3 px-4 text-right">Total Revenue Handled</th>
                    <th className="py-3 px-4 text-right">Avg Order Basket</th>
                    <th className="py-3 px-4 text-center">Shifts Completed</th>
                    <th className="py-3 px-4 text-right">Drawer Discrepancy Variance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {cashierData.map((c: any) => {
                    const isBalanced = c.totalVariance === 0;
                    const isShort = c.totalVariance < 0;
                    return (
                      <tr key={c.cashierId} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-cyan-400 font-black text-xs">
                            {c.cashierName.slice(0, 1)}
                          </div>
                          <span>{c.cashierName}</span>
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-cyan-400">{c.totalOrders}</td>
                        <td className="py-3 px-4 text-right font-mono font-black text-white">Rs. {c.totalRevenue.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono text-slate-300">Rs. {c.averageTicket.toFixed(2)}</td>
                        <td className="py-3 px-4 text-center font-bold text-slate-400">{c.totalShifts}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] ${
                              isBalanced
                                ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
                                : isShort
                                ? "text-rose-400 bg-rose-500/10 border border-rose-500/20"
                                : "text-blue-400 bg-blue-500/10 border border-blue-500/20"
                            }`}
                          >
                            {isBalanced ? "Balanced (Rs. 0.00)" : `${c.totalVariance >= 0 ? "+" : "-"}Rs. ${Math.abs(c.totalVariance).toFixed(2)}`}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {cashierData.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-xs text-slate-400">
                        No cashier performance records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
