"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Undo2, Search, RefreshCw, Plus, X, AlertTriangle,
  CheckCircle, Package, CreditCard, ChevronDown, ChevronUp, Receipt,
} from "lucide-react";
import { IReturn, IOrder } from "@/types";

const REFUND_METHOD_LABELS: Record<string, string> = {
  CASH: "Cash Refund",
  CARD: "Card Refund",
  STORE_CREDIT: "Store Credit",
};

const REFUND_COLORS: Record<string, string> = {
  CASH:          "text-emerald-400 bg-emerald-950/50 border-emerald-800",
  CARD:          "text-blue-400 bg-blue-950/50 border-blue-800",
  STORE_CREDIT:  "text-sky-400 bg-sky-950/50 border-sky-800",
};

export default function ReturnsPage() {
  const [returns, setReturns] = useState<IReturn[]>([]);
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // New Return modal
  const [showModal, setShowModal] = useState(false);
  const [lookupInvoice, setLookupInvoice] = useState("");
  const [foundOrder, setFoundOrder] = useState<IOrder | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isLooking, setIsLooking] = useState(false);

  const [returnItems, setReturnItems] = useState<{
    productId: string; productName: string; barcode: string;
    quantity: number; price: number; condition: "SELLABLE" | "DAMAGED"; reason: string;
  }[]>([]);
  const [refundMethod, setRefundMethod] = useState<"CASH" | "CARD" | "STORE_CREDIT">("CASH");
  const [customerName, setCustomerName] = useState("Customer");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const timestamp = Date.now();
      const [retRes, ordRes] = await Promise.all([
        fetch(`/api/returns?_t=${timestamp}`, { cache: "no-store", headers: { "Cache-Control": "no-cache" } }),
        fetch(`/api/orders?limit=200&_t=${timestamp}`, { cache: "no-store", headers: { "Cache-Control": "no-cache" } }),
      ]);
      const retData = await retRes.json();
      const ordData = await ordRes.json();
      if (retData.returns) setReturns(retData.returns);
      if (ordData.orders) setOrders(ordData.orders);
    } catch (e) {
      console.error("Failed to load returns data:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNewReturn = () => {
    setLookupInvoice("");
    setFoundOrder(null);
    setLookupError(null);
    setReturnItems([]);
    setRefundMethod("CASH");
    setCustomerName("Customer");
    setNotes("");
    setErrorMsg(null);
    setShowModal(true);
  };

  const selectOrder = (order: IOrder) => {
    setLookupInvoice(order.orderNumber);
    setFoundOrder(order);
    setLookupError(null);
    setErrorMsg(null);
    setReturnItems(
      (order.items || []).map((item) => ({
        productId: item.productId,
        productName: item.name,
        barcode: item.barcode,
        quantity: item.quantity,
        price: item.unitPrice,
        condition: "SELLABLE",
        reason: "Customer return",
      }))
    );
    setCustomerName(order.customerName || "Customer");
  };

  const lookupOrder = async () => {
    const raw = lookupInvoice.trim();
    if (!raw) {
      setLookupError("Enter an invoice number or select a recent order.");
      return;
    }
    setIsLooking(true);
    setLookupError(null);
    try {
      const timestamp = Date.now();
      // 1. Try finding in already fetched orders (case-insensitive & with/without INV-)
      let found = orders.find(
        (o) =>
          o.orderNumber?.toLowerCase() === raw.toLowerCase() ||
          o._id?.toLowerCase() === raw.toLowerCase() ||
          (!raw.toUpperCase().startsWith("INV-") && o.orderNumber?.toLowerCase() === `inv-${raw}`.toLowerCase())
      );

      // 2. If not found in cache, search directly via API
      if (!found) {
        const res = await fetch(`/api/orders/${encodeURIComponent(raw)}?_t=${timestamp}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.order) {
            found = data.order;
          }
        }
      }

      // 3. If still not found and doesn't start with INV-, try with INV- prefix via API
      if (!found && !raw.toUpperCase().startsWith("INV-")) {
        const withInv = `INV-${raw}`;
        const res = await fetch(`/api/orders/${encodeURIComponent(withInv)}?_t=${timestamp}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.order) {
            found = data.order;
          }
        }
      }

      if (!found) {
        setLookupError(`Invoice "${raw}" not found. Verify the number or pick from recent orders.`);
        setFoundOrder(null);
        return;
      }

      selectOrder(found);
    } catch (err: any) {
      setLookupError(err?.message || "Failed to search for invoice.");
    } finally {
      setIsLooking(false);
    }
  };

  const updateReturnItem = (idx: number, field: string, value: string | number) => {
    setReturnItems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const removeReturnItem = (idx: number) => {
    setReturnItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundOrder || returnItems.length === 0) {
      setErrorMsg("Find a valid invoice and select at least one return item.");
      return;
    }
    const hasInvalidQty = returnItems.some((item) => {
      const origItem = foundOrder.items.find(
        (o) => o.productId === item.productId || o.barcode === item.barcode
      );
      return !origItem || item.quantity <= 0 || item.quantity > origItem.quantity;
    });
    if (hasInvalidQty) {
      setErrorMsg("Return quantity cannot exceed the original purchased quantity.");
      return;
    }
    setIsSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: foundOrder._id,
          orderNumber: foundOrder.orderNumber,
          items: returnItems.map((i) => ({
            productId: i.productId,
            name: i.productName,
            productName: i.productName,
            barcode: i.barcode,
            quantityReturned: Number(i.quantity),
            quantity: Number(i.quantity),
            unitPrice: Number(i.price),
            price: Number(i.price),
            refundAmount: Number(i.price) * Number(i.quantity),
            condition: i.condition,
            reason: i.reason || "Customer return",
          })),
          refundMethod,
          customerName,
          notes,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Return failed");
      }
      const resData = await res.json();
      if (resData.return) {
        setReturns((prev) => [resData.return, ...prev.filter((r) => r._id !== resData.return._id)]);
      }
      setShowModal(false);
      await load();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed");
    } finally {
      setIsSaving(false);
    }
  };

  const refundTotal = returnItems.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 0), 0);

  const filtered = returns.filter((r) => {
    const q = search.toLowerCase();
    return !q || r.returnNumber?.toLowerCase().includes(q) || r.orderNumber.toLowerCase().includes(q) || (r.customerName || "").toLowerCase().includes(q);
  });

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-slate-950 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-white flex items-center gap-2 text-balance">
              <Undo2 className="size-5 text-emerald-400" />
              RETURNS & REFUNDS
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 text-pretty">
              Process customer returns, issue refunds, and manage restocking of sellable returned items
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={load}
              aria-label="Refresh returns list"
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={openNewReturn}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Plus className="size-4" /> Process Return
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by return #, invoice, or customer..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>

        {/* Returns List */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="py-12 text-center text-slate-500 text-sm">Loading returns...</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-3 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-500">
                <Undo2 className="size-6" />
              </div>
              <div>
                <p className="font-semibold text-sm text-slate-200 text-balance">No returns recorded</p>
                <p className="text-xs text-slate-500 mt-0.5 text-pretty">
                  Look up a completed sales invoice to issue a customer refund and restock inventory.
                </p>
              </div>
              <button
                onClick={openNewReturn}
                className="mt-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 shadow-md shadow-emerald-500/20 transition-colors"
              >
                <Plus className="size-4" /> Process Return
              </button>
            </div>
          ) : filtered.map((ret) => {
            const isExpanded = expandedId === ret._id;
            const refColor = REFUND_COLORS[ret.refundMethod] || REFUND_COLORS.CASH;
            const date = ret.createdAt ? new Date(ret.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "N/A";

            return (
              <div key={ret._id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : ret._id)}
                      aria-label={isExpanded ? "Collapse return details" : "Expand return details"}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors shrink-0"
                    >
                      {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="font-mono font-bold text-amber-400 text-sm tabular-nums">{ret.returnNumber || `RTN-${ret._id?.slice(-6)}`}</div>
                      <div className="text-xs text-slate-400 truncate">Invoice: <span className="text-slate-200 font-mono tabular-nums">{ret.orderNumber}</span> · {ret.customerName}</div>
                      <div className="text-[10px] text-slate-500 tabular-nums">{date} · by {ret.cashierName}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${refColor}`}>
                      <CreditCard className="size-3" />
                      {REFUND_METHOD_LABELS[ret.refundMethod]}
                    </span>
                    <div className="text-right">
                      <div className="font-black text-white font-mono text-sm tabular-nums">-Rs. {(Number(ret.totalRefund) || 0).toFixed(2)}</div>
                      <div className="text-[10px] text-slate-500 tabular-nums">{ret.items?.length || 0} items</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckCircle className="size-4 text-emerald-400" />
                      <span className="text-[10px] text-emerald-400 font-semibold">Processed</span>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/50 p-4 space-y-3 text-xs">
                    {ret.notes && (
                      <div className="text-slate-400 italic text-[11px]">📋 {ret.notes}</div>
                    )}
                    <table className="w-full text-left">
                      <thead className="text-[10px] uppercase text-slate-500 border-b border-slate-800">
                        <tr>
                          <th className="pb-2">Product</th>
                          <th className="pb-2 text-center">Qty Returned</th>
                          <th className="pb-2 text-center">Unit Price</th>
                          <th className="pb-2 text-center">Condition</th>
                          <th className="pb-2">Return Reason</th>
                          <th className="pb-2 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {(ret.items || []).map((item: any, idx) => {
                          const unitPrice = Number(item.unitPrice ?? item.price ?? 0);
                          const qty = Number(item.quantityReturned ?? item.quantity ?? 0);
                          const subtotal = Number(item.refundAmount ?? (unitPrice * qty));
                          return (
                            <tr key={idx} className="text-slate-300">
                              <td className="py-2">
                                <div className="font-medium text-pretty">{item.name || item.productName || "Product"}</div>
                                <div className="font-mono text-[10px] text-slate-500 tabular-nums">{item.barcode}</div>
                              </td>
                              <td className="py-2 text-center font-mono tabular-nums">{qty}</td>
                              <td className="py-2 text-center font-mono tabular-nums">Rs. {unitPrice.toFixed(2)}</td>
                              <td className="py-2 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.condition === "SELLABLE" ? "text-emerald-300 bg-emerald-950/60 border border-emerald-800" : "text-rose-300 bg-rose-950/60 border border-rose-800"}`}>
                                  {item.condition}
                                </span>
                              </td>
                              <td className="py-2 text-slate-400 text-pretty">{item.reason || "—"}</td>
                              <td className="py-2 text-right font-mono font-bold text-white tabular-nums">Rs. {subtotal.toFixed(2)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    <div className="flex justify-end">
                      <div className="text-sm font-black text-amber-400 font-mono tabular-nums">Total Refunded: Rs. {(Number(ret.totalRefund) || 0).toFixed(2)}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Process Return Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl my-8">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-black text-sm text-white">PROCESS CUSTOMER RETURN</h3>
              <button
                onClick={() => setShowModal(false)}
                aria-label="Close return modal"
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-800"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 text-xs">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="size-4 text-rose-400 shrink-0" /><span>{errorMsg}</span>
                </div>
              )}

              {/* Step 1: Invoice Lookup */}
              <div>
                <label className="block font-black text-slate-200 mb-2 text-sm uppercase tracking-wider">Step 1: Find Original Invoice</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Receipt className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <input type="text" value={lookupInvoice} onChange={(e) => setLookupInvoice(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && lookupOrder()}
                      placeholder="Enter invoice number e.g. INV-20261019-1234"
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500" />
                  </div>
                  <button type="button" onClick={lookupOrder} disabled={isLooking}
                    className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50">
                    {isLooking ? "Searching..." : "Lookup"}
                  </button>
                </div>
                {lookupError && <p className="text-rose-400 mt-1.5 text-[11px]">{lookupError}</p>}

                {/* Quick Select from Recent Orders */}
                {orders.length > 0 && !foundOrder && (
                  <div className="mt-3">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block mb-1.5">
                      Or select from recent sales:
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                      {orders.slice(0, 6).map((ord) => (
                        <button
                          key={ord._id}
                          type="button"
                          onClick={() => selectOrder(ord)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left transition-colors flex items-center gap-2 text-[11px]"
                        >
                          <span className="font-mono font-bold text-amber-300 tabular-nums">{ord.orderNumber}</span>
                          <span className="text-slate-400 tabular-nums">· Rs. {(Number(ord.totalAmount) || 0).toFixed(2)}</span>
                          <span className="text-slate-500 truncate max-w-[90px]">({ord.customerName})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {foundOrder && (
                  <div className="mt-2 p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/50 text-emerald-300 text-[11px] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="size-4 text-emerald-400" />
                      <span>
                        Found: <strong className="font-mono text-white tabular-nums">{foundOrder.orderNumber}</strong> · Rs. {(Number(foundOrder.totalAmount) || 0).toFixed(2)} · {foundOrder.items.length} items · {foundOrder.customerName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFoundOrder(null);
                        setReturnItems([]);
                      }}
                      className="text-slate-400 hover:text-white underline text-[10px]"
                    >
                      Change Invoice
                    </button>
                  </div>
                )}
              </div>

              {/* Step 2: Return Items */}
              {foundOrder && (
                <form onSubmit={handleSubmitReturn} className="space-y-4">
                  <div>
                    <label className="block font-black text-slate-200 mb-2 text-sm uppercase tracking-wider">Step 2: Select Items to Return</label>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {returnItems.map((item, idx) => (
                        <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-800 grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-3">
                            <div className="font-semibold text-slate-100 text-[11px] text-pretty">{item.productName}</div>
                            <div className="font-mono text-[10px] text-slate-500 tabular-nums">{item.barcode}</div>
                          </div>
                          <div className="col-span-2">
                            <input type="number" min="1" max={foundOrder.items.find((o) => o.productId === item.productId || o.barcode === item.barcode)?.quantity || 9999}
                              value={item.quantity} onChange={(e) => updateReturnItem(idx, "quantity", Math.max(1, parseInt(e.target.value) || 1))}
                              className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-emerald-500 tabular-nums" />
                          </div>
                          <div className="col-span-2 text-center font-mono text-slate-300 text-[11px] tabular-nums">Rs. {item.price.toFixed(2)}</div>
                          <div className="col-span-2">
                            <select value={item.condition} onChange={(e) => updateReturnItem(idx, "condition", e.target.value)}
                              className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-[11px] text-white focus:outline-none focus:border-emerald-500">
                              <option value="SELLABLE">Sellable</option>
                              <option value="DAMAGED">Damaged</option>
                            </select>
                          </div>
                          <div className="col-span-2">
                            <input type="text" value={item.reason} onChange={(e) => updateReturnItem(idx, "reason", e.target.value)}
                              placeholder="Reason" className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-[11px] text-white focus:outline-none focus:border-emerald-500" />
                          </div>
                          <div className="col-span-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => removeReturnItem(idx)}
                              aria-label="Remove item from return"
                              className="p-1 text-slate-500 hover:text-rose-400"
                            >
                              <X className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Refund Details */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Refund Method</label>
                      <select value={refundMethod} onChange={(e) => setRefundMethod(e.target.value as "CASH" | "CARD" | "STORE_CREDIT")}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500">
                        <option value="CASH">💵 Cash Refund</option>
                        <option value="CARD">💳 Card Refund</option>
                        <option value="STORE_CREDIT">🏪 Store Credit</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Customer Name</label>
                      <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Notes</label>
                    <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)}
                      placeholder="Additional notes or manager approval ref..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500" />
                  </div>

                  {/* Summary */}
                  {returnItems.length > 0 && (
                    <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-800/40 flex items-center justify-between">
                      <span className="text-amber-300 text-xs text-pretty">
                        <Package className="size-3.5 inline mr-1" />
                        {returnItems.length} items · SELLABLE will be restocked automatically
                      </span>
                      <span className="font-black text-amber-400 font-mono tabular-nums">-Rs. {refundTotal.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                    <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300">Cancel</button>
                    <button type="submit" disabled={isSaving || returnItems.length === 0}
                      className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl transition-all shadow-md shadow-amber-500/20 disabled:opacity-50 tabular-nums">
                      {isSaving ? "Processing..." : `Process Return & Refund Rs. ${refundTotal.toFixed(2)}`}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
