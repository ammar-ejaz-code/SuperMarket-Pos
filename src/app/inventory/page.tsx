"use client";

import React, { useState, useEffect } from "react";
import {
  Activity, Search, RefreshCw, ArrowUpCircle, ArrowDownCircle,
  Filter, Package, BarChart3, Plus, X, AlertTriangle,
} from "lucide-react";
import { IInventoryMovement, IProduct, MovementType } from "@/types";

const MOVEMENT_STYLES: Record<MovementType, { label: string; color: string; sign: "+" | "-" }> = {
  PURCHASE_RECEIPT:  { label: "Purchase Receipt",  color: "text-emerald-400 bg-emerald-950/50 border-emerald-800", sign: "+" },
  SALE:              { label: "POS Sale",           color: "text-blue-400 bg-blue-950/50 border-blue-800",          sign: "-" },
  CUSTOMER_RETURN:   { label: "Customer Return",    color: "text-amber-400 bg-amber-950/50 border-amber-800",       sign: "+" },
  DAMAGE_LOSS:       { label: "Damage / Loss",      color: "text-rose-400 bg-rose-950/50 border-rose-800",          sign: "-" },
  RESTOCK_TRANSFER:  { label: "Restock Transfer",   color: "text-indigo-400 bg-indigo-950/50 border-indigo-800",   sign: "+" },
  MANUAL_ADJUSTMENT: { label: "Manual Adjustment",  color: "text-slate-300 bg-slate-800 border-slate-700",         sign: "+" },
};

export default function InventoryPage() {
  const [movements, setMovements] = useState<IInventoryMovement[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [isLoading, setIsLoading] = useState(true);

  // Adjustment modal
  const [showAdjModal, setShowAdjModal] = useState(false);
  const [adjProductId, setAdjProductId] = useState("");
  const [adjQty, setAdjQty] = useState("");
  const [adjType, setAdjType] = useState<MovementType>("MANUAL_ADJUSTMENT");
  const [adjReason, setAdjReason] = useState("");
  const [isSavingAdj, setIsSavingAdj] = useState(false);
  const [adjError, setAdjError] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      const [movRes, prodRes] = await Promise.all([
        fetch("/api/inventory/movements"),
        fetch("/api/products"),
      ]);
      const movData = await movRes.json();
      const prodData = await prodRes.json();
      if (movData.movements) setMovements(movData.movements);
      if (prodData.products) setProducts(prodData.products);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjProductId || adjQty === "") {
      setAdjError("Product and quantity are required.");
      return;
    }
    setIsSavingAdj(true);
    setAdjError(null);
    try {
      const res = await fetch("/api/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: adjProductId,
          quantityChange: Number(adjQty),
          reason: adjReason || "Manual adjustment",
          type: adjType,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Adjustment failed");
      }
      setShowAdjModal(false);
      load();
    } catch (err: unknown) {
      setAdjError(err instanceof Error ? err.message : "Failed");
    } finally {
      setIsSavingAdj(false);
    }
  };

  const filtered = movements.filter((m) => {
    const matchType = typeFilter === "ALL" || m.type === typeFilter;
    const q = search.toLowerCase();
    const matchQ = !q || m.productName.toLowerCase().includes(q) || m.barcode.toLowerCase().includes(q) || (m.referenceId || "").toLowerCase().includes(q);
    return matchType && matchQ;
  });

  // Compute summary stats
  const totalIn = movements.filter((m) => m.quantityChange > 0).reduce((s, m) => s + m.quantityChange, 0);
  const totalOut = movements.filter((m) => m.quantityChange < 0).reduce((s, m) => s + Math.abs(m.quantityChange), 0);
  const damageCount = movements.filter((m) => m.type === "DAMAGE_LOSS").length;

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-slate-950 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-white flex items-center gap-2 text-balance">
              <Activity className="size-5 text-emerald-400" />
              INVENTORY MOVEMENTS & AUDIT LOG
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 text-pretty">
              Complete stock movement history: sales deductions, purchase receipts, returns, adjustments, and damage logs
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={load}
              aria-label="Refresh Inventory Movements"
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={() => { setAdjProductId(products[0]?._id || ""); setAdjQty(""); setAdjType("MANUAL_ADJUSTMENT"); setAdjReason(""); setAdjError(null); setShowAdjModal(true); }}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 shadow-md transition-colors"
            >
              <Plus className="size-4" /> Stock Adjustment
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-900/50 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
              <ArrowUpCircle className="size-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-bold uppercase">Total Stock In</div>
              <div className="text-lg font-black text-emerald-400 font-mono tabular-nums">+{totalIn}</div>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900 border border-blue-900/50 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400">
              <ArrowDownCircle className="size-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-bold uppercase">Total Stock Out</div>
              <div className="text-lg font-black text-blue-400 font-mono">-{totalOut}</div>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900 border border-rose-900/50 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400 font-bold uppercase">Damage Events</div>
              <div className="text-lg font-black text-rose-400 font-mono">{damageCount}</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name, barcode, or reference ID..."
              className="w-full pl-10 pr-4 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            {(["ALL", ...Object.keys(MOVEMENT_STYLES)] as const).map((t) => (
              <button key={t} onClick={() => setTypeFilter(t as string)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${typeFilter === t ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>
                {t === "ALL" ? "All" : MOVEMENT_STYLES[t as MovementType]?.label || t}
              </button>
            ))}
          </div>
        </div>

        {/* Movements Log Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-850/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Movement Type</th>
                  <th className="py-3 px-4 text-center">Change</th>
                  <th className="py-3 px-4 text-center">Prev Stock</th>
                  <th className="py-3 px-4 text-center">New Stock</th>
                  <th className="py-3 px-4">Reference / Reason</th>
                  <th className="py-3 px-4">Performed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {isLoading ? (
                  <tr><td colSpan={8} className="py-12 text-center text-slate-500">Loading movements...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={8} className="py-12 text-center text-slate-500">No movements recorded yet. Start selling or receiving stock!</td></tr>
                ) : filtered.map((m) => {
                  const cfg = MOVEMENT_STYLES[m.type];
                  const isPositive = m.quantityChange > 0;
                  const date = new Date(m.createdAt).toLocaleString("en-US", { dateStyle: "short", timeStyle: "short" });

                  return (
                    <tr key={m._id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{date}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-100">{m.productName}</div>
                        <div className="text-[10px] font-mono text-slate-500">{m.barcode}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cfg.color}`}>
                          {cfg.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-black font-mono text-sm ${isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                          {isPositive ? "+" : ""}{m.quantityChange}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-400">{m.previousStock}</td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-white">{m.newStock}</td>
                      <td className="py-3 px-4">
                        {m.referenceId && (
                          <div className="font-mono text-emerald-400/80 text-[10px] font-semibold">{m.referenceId}</div>
                        )}
                        <div className="text-slate-400 text-[11px] line-clamp-1">{m.reason || "—"}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-300 text-[11px]">{m.performedBy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Manual Adjustment Modal */}
      {showAdjModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-black text-sm text-white">STOCK ADJUSTMENT</h3>
              <button onClick={() => setShowAdjModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdjustment} className="p-5 space-y-4 text-xs">
              {adjError && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" /><span>{adjError}</span>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Product *</label>
                <select value={adjProductId} onChange={(e) => setAdjProductId(e.target.value)} required
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500">
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>{p.name} (Stock: {p.stockQuantity})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Movement Type</label>
                <select value={adjType} onChange={(e) => setAdjType(e.target.value as MovementType)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500">
                  <option value="MANUAL_ADJUSTMENT">Manual Adjustment (add/remove)</option>
                  <option value="DAMAGE_LOSS">Damage / Expiry Loss</option>
                  <option value="RESTOCK_TRANSFER">Restock / Transfer In</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Quantity Change *</label>
                <input type="number" value={adjQty} onChange={(e) => setAdjQty(e.target.value)} required
                  placeholder="e.g. +10 to add, -5 to remove"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500" />
                <p className="text-[10px] text-slate-500 mt-1">Use positive (+) to add stock, negative (-) to remove</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Reason / Notes</label>
                <input type="text" value={adjReason} onChange={(e) => setAdjReason(e.target.value)}
                  placeholder="e.g. Annual physical count variance, breakage, etc."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500" />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setShowAdjModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300">Cancel</button>
                <button type="submit" disabled={isSavingAdj} className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl transition-all">
                  {isSavingAdj ? "Saving..." : "Apply Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
