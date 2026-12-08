"use client";

import React, { useState, useEffect } from "react";
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Trash2,
  Calendar,
  Building2,
  Zap,
  Wrench,
  Users,
  Megaphone,
  Coins,
  CreditCard,
  Building,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  X,
  FileSpreadsheet,
  ArrowDownRight,
  TrendingDown,
} from "lucide-react";
import { IExpense, ExpenseCategory, ExpensePaymentMethod } from "@/types";

const CATEGORY_META: Record<
  ExpenseCategory,
  { label: string; icon: React.ElementType; color: string; border: string }
> = {
  UTILITIES:   { label: "Utilities & Power", icon: Zap,        color: "text-amber-400 bg-amber-500/10", border: "border-amber-500/20" },
  RENT:        { label: "Rent & Facilities", icon: Building2,  color: "text-indigo-400 bg-indigo-500/10", border: "border-indigo-500/20" },
  SUPPLIES:    { label: "Packaging & Store", icon: Receipt,    color: "text-cyan-400 bg-cyan-500/10", border: "border-cyan-500/20" },
  MAINTENANCE: { label: "Equipment Repairs", icon: Wrench,     color: "text-rose-400 bg-rose-500/10", border: "border-rose-500/20" },
  SALARIES:    { label: "Staff Wages",       icon: Users,      color: "text-emerald-400 bg-emerald-500/10", border: "border-emerald-500/20" },
  MARKETING:   { label: "Flyers & Promo",    icon: Megaphone,  color: "text-blue-400 bg-blue-500/10", border: "border-blue-500/20" },
  PETTY_CASH:  { label: "Petty Cash",        icon: Coins,      color: "text-yellow-400 bg-yellow-500/10", border: "border-yellow-500/20" },
  MISC:        { label: "Miscellaneous",     icon: Receipt,    color: "text-slate-400 bg-slate-500/10", border: "border-slate-500/20" },
};

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<IExpense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [dateBounds, setDateBounds] = useState<{ startOfMonth: number; startOfToday: number } | null>(null);

  // Form State
  const [formCategory, setFormCategory] = useState<ExpenseCategory>("SUPPLIES");
  const [formDescription, setFormDescription] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formPaymentMethod, setFormPaymentMethod] = useState<ExpensePaymentMethod>("CASH");
  const [formPayee, setFormPayee] = useState("");
  const [formRef, setFormRef] = useState("");
  const [formPaidFromDrawer, setFormPaidFromDrawer] = useState(false);
  const [formNotes, setFormNotes] = useState("");

  const loadExpenses = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/expenses");
      const data = await res.json();
      if (data.expenses) setExpenses(data.expenses);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const now = new Date();
    setDateBounds({
      startOfMonth: new Date(now.getFullYear(), now.getMonth(), 1).getTime(),
      startOfToday: new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(),
    });
    loadExpenses();
  }, []);

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);

    const amt = parseFloat(formAmount);
    if (isNaN(amt) || amt <= 0) {
      setActionError("Please enter a valid expense amount greater than 0.");
      return;
    }
    if (!formDescription.trim() || !formPayee.trim()) {
      setActionError("Description and Payee are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: formCategory,
          description: formDescription,
          amount: amt,
          paymentMethod: formPaymentMethod,
          payee: formPayee,
          referenceNumber: formRef,
          paidFromCashDrawer: formPaidFromDrawer,
          notes: formNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create expense");

      setShowAddModal(false);
      // Reset form
      setFormDescription("");
      setFormAmount("");
      setFormPayee("");
      setFormRef("");
      setFormPaidFromDrawer(false);
      setFormNotes("");
      loadExpenses();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id: string, expenseNumber: string) => {
    if (!confirm(`Are you sure you want to delete expense ${expenseNumber}?`)) return;
    try {
      const res = await fetch(`/api/expenses?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        loadExpenses();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filtered list
  const filtered = expenses.filter((e) => {
    const matchesSearch =
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.payee.toLowerCase().includes(search.toLowerCase()) ||
      e.expenseNumber.toLowerCase().includes(search.toLowerCase()) ||
      (e.referenceNumber && e.referenceNumber.toLowerCase().includes(search.toLowerCase()));

    const matchesCategory = categoryFilter === "ALL" || e.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // KPI Calculations
  const monthTotal = dateBounds
    ? expenses
        .filter((e) => new Date(e.expenseDate).getTime() >= dateBounds.startOfMonth)
        .reduce((sum, e) => sum + e.amount, 0)
    : 0;

  const todayTotal = dateBounds
    ? expenses
        .filter((e) => new Date(e.expenseDate).getTime() >= dateBounds.startOfToday)
        .reduce((sum, e) => sum + e.amount, 0)
    : 0;

  const drawerTotal = expenses
    .filter((e) => e.paidFromCashDrawer)
    .reduce((sum, e) => sum + e.amount, 0);

  // Category breakdown
  const categoryTotals: Record<string, number> = {};
  expenses.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <TrendingDown className="size-6 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2 text-balance">
              Supermarket Operating Expenses
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Phase 3
              </span>
            </h1>
            <p className="text-xs text-slate-400 text-pretty">
              Utilities, maintenance, packaging supplies, petty cash drops, and vendor payouts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadExpenses}
            disabled={isLoading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin text-amber-400" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => {
              setActionError(null);
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-colors"
          >
            <Plus className="size-4" />
            <span>Record New Expense</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl relative overflow-hidden">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Month Expenses (Total)
          </span>
          <span className="text-2xl font-black text-white">
            Rs. {monthTotal.toFixed(2)}
          </span>
          <span className="block text-[10px] text-slate-400 mt-1">Calendar month operating spend</span>
          <div className="absolute right-3 top-3 w-8 h-8 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl relative overflow-hidden">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Today's Outflows
          </span>
          <span className="text-2xl font-black text-amber-400">
            Rs. {todayTotal.toFixed(2)}
          </span>
          <span className="block text-[10px] text-slate-400 mt-1">Recorded today</span>
          <div className="absolute right-3 top-3 w-8 h-8 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl relative overflow-hidden">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Drawer Petty Cash Paid
          </span>
          <span className="text-2xl font-black text-rose-400">
            Rs. {drawerTotal.toFixed(2)}
          </span>
          <span className="block text-[10px] text-slate-400 mt-1">Deducted from cashier drawer</span>
          <div className="absolute right-3 top-3 w-8 h-8 rounded-xl bg-slate-800 text-rose-400 flex items-center justify-center">
            <Coins className="w-4 h-4" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-xl relative overflow-hidden">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Active Records
          </span>
          <span className="text-2xl font-black text-cyan-400">
            {expenses.length} Entries
          </span>
          <span className="block text-[10px] text-slate-400 mt-1">Logged expenses in ledger</span>
          <div className="absolute right-3 top-3 w-8 h-8 rounded-xl bg-slate-800 text-cyan-400 flex items-center justify-center">
            <Receipt className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Category Breakdown Chips / Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by payee, invoice #, description..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Category Scroll Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-2xl">
          <button
            onClick={() => setCategoryFilter("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
              categoryFilter === "ALL"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
            }`}
          >
            All Categories
          </button>
          {(Object.keys(CATEGORY_META) as ExpenseCategory[]).map((cat) => {
            const meta = CATEGORY_META[cat];
            const isSelected = categoryFilter === cat;
            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                  isSelected
                    ? "bg-amber-500 text-slate-950 shadow-md"
                    : "bg-slate-900/80 text-slate-300 hover:text-white border border-slate-800"
                }`}
              >
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Expenses Table */}
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-950/60 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                <th className="py-3 px-4">Expense #</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Description & Payee</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Method & Drawer</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center">Recorded By</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((item) => {
                const meta = CATEGORY_META[item.category] || CATEGORY_META.MISC;
                const Icon = meta.icon;
                return (
                  <tr key={item._id} className="hover:bg-slate-800/30 transition-colors">
                    
                    {/* Expense # */}
                    <td className="py-3 px-4 font-mono font-bold text-white">
                      {item.expenseNumber}
                      {item.referenceNumber && (
                        <span className="block text-[10px] text-slate-400 font-normal">
                          Ref: {item.referenceNumber}
                        </span>
                      )}
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold ${meta.color} ${meta.border}`}>
                        <Icon className="w-3 h-3" />
                        {meta.label}
                      </span>
                    </td>

                    {/* Description & Payee */}
                    <td className="py-3 px-4">
                      <span className="font-bold text-white block">{item.description}</span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        Payee: <strong className="text-slate-300 font-medium">{item.payee}</strong>
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(item.expenseDate).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    {/* Payment Method & Drawer */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-slate-300 border border-slate-700">
                          {item.paymentMethod}
                        </span>
                        {item.paidFromCashDrawer && (
                          <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 text-[9px] font-black uppercase border border-rose-500/20">
                            Cash Drawer
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="py-3 px-4 text-right">
                      <span className="font-mono font-black text-sm text-white">
                        Rs. {item.amount.toFixed(2)}
                      </span>
                    </td>

                    {/* Recorded By */}
                    <td className="py-3 px-4 text-center">
                      <span className="text-slate-400 text-[11px] block">{item.recordedByName}</span>
                      <span className="text-[9px] font-bold uppercase text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        {item.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDeleteExpense(item._id, item.expenseNumber)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete Expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    No operating expenses found matching the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL: RECORD EXPENSE ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-white text-base">Record Operating Expense</h3>
                  <p className="text-xs text-slate-400">Log utilities, store supplies, repairs or petty cash</p>
                </div>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleCreateExpense} className="space-y-4">
              
              {/* Category Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Expense Department / Category</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(CATEGORY_META) as ExpenseCategory[]).map((cat) => {
                    const meta = CATEGORY_META[cat];
                    const Icon = meta.icon;
                    const isSelected = formCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFormCategory(cat)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? "bg-amber-500/15 border-amber-500 text-amber-300 font-bold shadow-md shadow-amber-500/10"
                            : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Icon className="w-4 h-4 mb-1" />
                        <span className="block text-[10px] leading-tight">{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Description *</label>
                <input
                  type="text"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-amber-500 focus:outline-none"
                  placeholder="e.g., Grocery checkout plastic carrier bags 5,000 count"
                />
              </div>

              {/* Amount & Payment Method */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Amount (PKR) *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">Rs.</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={formAmount}
                      onChange={(e) => setFormAmount(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold text-sm focus:border-amber-500 focus:outline-none"
                      placeholder="120.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Payment Method</label>
                  <select
                    value={formPaymentMethod}
                    onChange={(e) => setFormPaymentMethod(e.target.value as ExpensePaymentMethod)}
                    className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-amber-500 focus:outline-none"
                  >
                    <option value="CASH">Cash</option>
                    <option value="BANK_TRANSFER">Bank Transfer (ACH/Wire)</option>
                    <option value="CARD">Company Debit/Credit Card</option>
                    <option value="OTHER">Other Tender</option>
                  </select>
                </div>
              </div>

              {/* Payee & Reference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Payee / Vendor *</label>
                  <input
                    type="text"
                    value={formPayee}
                    onChange={(e) => setFormPayee(e.target.value)}
                    required
                    className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-amber-500 focus:outline-none"
                    placeholder="e.g., EcoPackaging Supplies Corp"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Invoice / Receipt #</label>
                  <input
                    type="text"
                    value={formRef}
                    onChange={(e) => setFormRef(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-amber-500 focus:outline-none"
                    placeholder="e.g., RCP-ECO-9921"
                  />
                </div>
              </div>

              {/* Cash Drawer Deduction Toggle */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="block text-xs font-bold text-white">Deduct directly from active Cash Drawer?</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    If enabled, this logs an automatic Cash-Out in the active drawer session.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formPaidFromDrawer}
                  onChange={(e) => setFormPaidFromDrawer(e.target.checked)}
                  className="w-5 h-5 rounded-lg accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Internal Notes (Optional)</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-amber-500 focus:outline-none"
                  placeholder="Additional context or approval reference"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 hover:brightness-110 disabled:opacity-50"
                >
                  {isSubmitting ? "Recording..." : "Save Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
