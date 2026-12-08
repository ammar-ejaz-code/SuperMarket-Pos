"use client";

import React, { useState, useEffect } from "react";
import { Search, FileText, Printer, RefreshCw, X, CreditCard, Banknote, Sparkles } from "lucide-react";
import { IOrder } from "@/types";
import { ThermalReceipt } from "@/components/receipt/ThermalReceipt";

export default function OrdersPage() {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (data.orders) setOrders(data.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.cashierName.toLowerCase().includes(q) ||
      (o.customerName && o.customerName.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-slate-950 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-400" />
              SALES TRANSACTIONS & RECEIPTS
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Review completed checkouts and reprint thermal receipts
            </p>
          </div>

          <button
            onClick={loadOrders}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice number, cashier, customer..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>

        {/* Orders Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-850/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Cashier</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4 text-center">Items</th>
                  <th className="py-3 px-4 text-center">Method</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-center">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-500">
                      Loading orders...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-500">
                      No sales recorded yet. Process a sale on the POS terminal!
                    </td>
                  </tr>
                ) : (
                  filtered.map((o) => {
                    const dateStr = new Date(o.createdAt).toLocaleString("en-US", {
                      dateStyle: "short",
                      timeStyle: "short",
                    });
                    const totalUnits = o.items.reduce((s, i) => s + i.quantity, 0);

                    return (
                      <tr key={o._id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                          {o.orderNumber}
                        </td>
                        <td className="py-3 px-4 text-slate-300">{dateStr}</td>
                        <td className="py-3 px-4 font-medium text-slate-200">{o.cashierName}</td>
                        <td className="py-3 px-4 text-slate-400">
                          {o.customerName || "Walk-in"}
                        </td>
                        <td className="py-3 px-4 text-center font-mono">
                          <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                            {totalUnits}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                            {o.paymentMethod === "CASH" && <Banknote className="w-3 h-3 text-emerald-400" />}
                            {o.paymentMethod === "CARD" && <CreditCard className="w-3 h-3 text-blue-400" />}
                            {o.paymentMethod === "SPLIT" && <Sparkles className="w-3 h-3 text-amber-400" />}
                            <span>{o.paymentMethod}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-black text-white text-sm">
                          Rs. {o.totalAmount.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => setSelectedOrder(o)}
                            className="px-3 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 font-semibold text-xs flex items-center gap-1 mx-auto transition-colors border border-emerald-500/30"
                          >
                            <Printer className="w-3.5 h-3.5" /> Receipt
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Thermal Receipt Preview Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-hidden animate-in fade-in print:static print:bg-transparent print:p-0 print:overflow-visible">
          <div className="relative max-w-md w-full max-h-[calc(100dvh-2rem)] flex flex-col print:max-h-none">
            <ThermalReceipt
              order={selectedOrder}
              onClose={() => setSelectedOrder(null)}
              autoPrint={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
