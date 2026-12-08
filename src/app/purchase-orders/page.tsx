"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  ClipboardList,
  RefreshCw,
  X,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Package,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
} from "lucide-react";
import { IPurchaseOrder, IProduct, ISupplier, POStatus } from "@/types";

const STATUS_CONFIG: Record<POStatus, { label: string; color: string; icon: React.ElementType }> = {
  DRAFT:     { label: "Draft",     color: "text-slate-400 bg-slate-800 border-slate-700",       icon: Clock       },
  ORDERED:   { label: "Ordered",   color: "text-amber-300 bg-amber-950/50 border-amber-700/50", icon: Truck       },
  RECEIVED:  { label: "Received",  color: "text-emerald-300 bg-emerald-950/50 border-emerald-700/50", icon: CheckCircle },
  CANCELLED: { label: "Cancelled", color: "text-rose-300 bg-rose-950/50 border-rose-700/50",    icon: XCircle     },
};

export default function PurchaseOrdersPage() {
  const [pos, setPos] = useState<IPurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // New PO modal
  const [showModal, setShowModal] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [expectedDate, setExpectedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [poItems, setPoItems] = useState<{ productId: string; barcode: string; name: string; costPrice: number; orderedQuantity: number }[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [posRes, supRes, prodRes] = await Promise.all([
        fetch("/api/purchase-orders"),
        fetch("/api/suppliers"),
        fetch("/api/products"),
      ]);
      const posData = await posRes.json();
      const supData = await supRes.json();
      const prodData = await prodRes.json();
      if (posData.purchaseOrders) setPos(posData.purchaseOrders);
      if (supData.suppliers) setSuppliers(supData.suppliers);
      if (prodData.products) setProducts(prodData.products);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      try {
        const [posRes, supRes, prodRes] = await Promise.all([
          fetch("/api/purchase-orders"),
          fetch("/api/suppliers"),
          fetch("/api/products"),
        ]);
        const posData = await posRes.json();
        const supData = await supRes.json();
        const prodData = await prodRes.json();

        if (!ignore) {
          if (posData.purchaseOrders) setPos(posData.purchaseOrders);
          if (supData.suppliers) setSuppliers(supData.suppliers);
          if (prodData.products) setProducts(prodData.products);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      ignore = true;
    };
  }, []);

  const openNewPO = () => {
    setSupplierId(suppliers[0]?._id || "");
    setExpectedDate("");
    setNotes("");
    setPoItems([]);
    setErrorMsg(null);
    setShowModal(true);
  };

  const addPoItem = () => {
    const firstProd = products[0];
    if (!firstProd) return;
    setPoItems((prev) => [...prev, {
      productId: firstProd._id,
      barcode: firstProd.barcode,
      name: firstProd.name,
      costPrice: firstProd.costPrice,
      orderedQuantity: 10,
    }]);
  };

  const updatePoItem = (idx: number, field: string, value: string | number) => {
    setPoItems((prev) => {
      const next = [...prev];
      if (field === "productId") {
        const prod = products.find((p) => p._id === value);
        if (prod) {
          next[idx] = { ...next[idx], productId: prod._id, barcode: prod.barcode, name: prod.name, costPrice: prod.costPrice };
        }
      } else {
        next[idx] = { ...next[idx], [field]: value };
      }
      return next;
    });
  };

  const removePoItem = (idx: number) => {
    setPoItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmitPO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || poItems.length === 0) {
      setErrorMsg("Select a supplier and add at least one item.");
      return;
    }
    setIsSaving(true);
    setErrorMsg(null);
    try {
      const selectedSupplier = suppliers.find((s) => s._id === supplierId);
      const res = await fetch("/api/purchase-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierId,
          supplierName: selectedSupplier?.name || "Supplier",
          items: poItems.map((i) => ({
            productId: i.productId,
            barcode: i.barcode,
            name: i.name,
            costPrice: Number(i.costPrice),
            orderedQuantity: Number(i.orderedQuantity),
          })),
          expectedDeliveryDate: expectedDate || undefined,
          notes,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create PO");
      }
      setShowModal(false);
      load();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  const updateStatus = async (id: string, newStatus: POStatus) => {
    await fetch(`/api/purchase-orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    load();
  };

  const filtered = pos.filter((p) => {
    const matchStatus = statusFilter === "ALL" || p.status === statusFilter;
    const q = search.toLowerCase();
    const matchQ = !q || p.poNumber.toLowerCase().includes(q) || p.supplierName.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const poTotal = filtered.reduce((s, p) => s + p.totalAmount, 0);

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-slate-950 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-white flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-400" />
              PURCHASE ORDERS
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">Create and manage supplier purchase orders and stock deliveries</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={load} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
            <button onClick={openNewPO} className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all">
              <Plus className="w-4 h-4" /> New Purchase Order
            </button>
          </div>
        </div>

        {/* Filters + Summary */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by PO number or supplier..." className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40" />
          </div>
          <div className="flex gap-2">
            {(["ALL", "DRAFT", "ORDERED", "RECEIVED", "CANCELLED"] as const).map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${statusFilter === s ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>
                {s === "ALL" ? "All" : STATUS_CONFIG[s as POStatus]?.label || s}
              </button>
            ))}
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span>{filtered.length} purchase orders</span>
          <span>·</span>
          <span>Total Value: <span className="text-white font-bold font-mono">Rs. {poTotal.toFixed(2)}</span></span>
        </div>

        {/* PO List */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="py-12 text-center text-slate-500 text-sm">Loading purchase orders...</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">No purchase orders found. Create your first PO to restock inventory.</div>
          ) : filtered.map((po) => {
            const cfg = STATUS_CONFIG[po.status];
            const Icon = cfg.icon;
            const isExpanded = expandedId === po._id;
            const orderDate = new Date(po.orderDate).toLocaleDateString("en-US", { dateStyle: "medium" });

            return (
              <div key={po._id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition-all">
                {/* PO Row Header */}
                <div className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <button onClick={() => setExpandedId(isExpanded ? null : po._id)} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors shrink-0">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="font-mono font-bold text-emerald-400 text-sm">{po.poNumber}</div>
                      <div className="text-xs text-slate-400 truncate">{po.supplierName} · {orderDate}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${cfg.color}`}>
                      <Icon className="w-3 h-3" />
                      {cfg.label}
                    </span>
                    <div className="text-right">
                      <div className="font-black text-white font-mono text-sm">Rs. {po.totalAmount.toFixed(2)}</div>
                      <div className="text-[10px] text-slate-500">{po.items.length} lines</div>
                    </div>
                    {/* Status Action Buttons */}
                    {po.status === "ORDERED" && (
                      <button onClick={() => updateStatus(po._id, "RECEIVED")}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-semibold hover:bg-emerald-500/30 transition-colors flex items-center gap-1">
                        <Package className="w-3.5 h-3.5" /> Mark Received
                      </button>
                    )}
                    {po.status === "DRAFT" && (
                      <button onClick={() => updateStatus(po._id, "ORDERED")}
                        className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-semibold hover:bg-amber-500/30 transition-colors flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5" /> Send Order
                      </button>
                    )}
                    {(po.status === "DRAFT" || po.status === "ORDERED") && (
                      <button onClick={() => updateStatus(po._id, "CANCELLED")}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors" title="Cancel PO">
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Line Items */}
                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/50 p-4 space-y-3 text-xs">
                    {po.notes && (
                      <div className="text-slate-400 italic text-[11px]">📋 {po.notes}</div>
                    )}
                    <table className="w-full text-left">
                      <thead className="text-[10px] uppercase text-slate-500 border-b border-slate-800">
                        <tr>
                          <th className="pb-2">Product</th>
                          <th className="pb-2 text-center">Ordered</th>
                          <th className="pb-2 text-center">Received</th>
                          <th className="pb-2 text-right">Unit Cost</th>
                          <th className="pb-2 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {po.items.map((item, idx) => (
                          <tr key={idx} className="text-slate-300">
                            <td className="py-2">
                              <div className="font-medium">{item.name}</div>
                              <div className="text-[10px] font-mono text-slate-500">{item.barcode}</div>
                            </td>
                            <td className="py-2 text-center font-mono">{item.orderedQuantity}</td>
                            <td className="py-2 text-center font-mono">
                              <span className={`font-bold ${item.receivedQuantity >= item.orderedQuantity ? "text-emerald-400" : item.receivedQuantity > 0 ? "text-amber-400" : "text-slate-500"}`}>
                                {item.receivedQuantity}
                              </span>
                            </td>
                            <td className="py-2 text-right font-mono">Rs. {item.costPrice.toFixed(2)}</td>
                            <td className="py-2 text-right font-mono font-bold text-white">Rs. {item.subtotal.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="flex justify-between text-xs border-t border-slate-800 pt-3">
                      <span className="text-slate-400">Created by: <span className="text-slate-200">{po.createdByName}</span></span>
                      {po.expectedDeliveryDate && (
                        <span className="text-slate-400">Expected: <span className="text-amber-300">{new Date(po.expectedDeliveryDate).toLocaleDateString()}</span></span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* New PO Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl my-8">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-black text-sm text-white">CREATE PURCHASE ORDER</h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPO} className="p-5 space-y-4 text-xs">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" /><span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-300 mb-1">Supplier *</label>
                  <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500">
                    <option value="">— Select Supplier —</option>
                    {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Expected Delivery</label>
                  <input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500" />
                </div>
              </div>

              {/* Line Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-semibold text-slate-300">Order Items</label>
                  <button type="button" onClick={addPoItem}
                    className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold hover:bg-emerald-500/30 transition-colors flex items-center gap-1">
                    <Plus className="w-3 h-3" /> Add Product
                  </button>
                </div>

                {poItems.length === 0 ? (
                  <div className="py-6 text-center text-slate-500 border border-dashed border-slate-700 rounded-xl">
                    Click &quot;Add Product&quot; to start building the order
                  </div>
                ) : (
                  <div className="space-y-2">
                    {poItems.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center p-3 bg-slate-950 rounded-xl border border-slate-800">
                        <div className="col-span-5">
                          <select value={item.productId} onChange={(e) => updatePoItem(idx, "productId", e.target.value)}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500">
                            {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                          </select>
                        </div>
                        <div className="col-span-2">
                          <input type="number" min="0.01" step="0.01" value={item.costPrice}
                            onChange={(e) => updatePoItem(idx, "costPrice", parseFloat(e.target.value))}
                            placeholder="Cost" className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-emerald-500" />
                        </div>
                        <div className="col-span-2">
                          <input type="number" min="1" value={item.orderedQuantity}
                            onChange={(e) => updatePoItem(idx, "orderedQuantity", parseInt(e.target.value) || 1)}
                            placeholder="Qty" className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-emerald-500" />
                        </div>
                        <div className="col-span-2 text-right font-mono font-bold text-white text-[11px]">
                          Rs. {(item.costPrice * item.orderedQuantity).toFixed(2)}
                        </div>
                        <div className="col-span-1 flex justify-end">
                          <button type="button" onClick={() => removePoItem(idx)} className="p-1 text-slate-500 hover:text-rose-400">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <div className="flex justify-end pr-1 text-xs font-black text-white">
                      Total: Rs. {poItems.reduce((s, i) => s + (i.costPrice * i.orderedQuantity), 0).toFixed(2)}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Notes / Special Instructions</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions or remarks..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500" />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl transition-all shadow-md shadow-emerald-500/20">
                  {isSaving ? "Creating..." : "Create Purchase Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}