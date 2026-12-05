"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  DollarSign,
  ShoppingCart,
  Package,
  AlertTriangle,
  ArrowUpRight,
  Store,
  Layers,
  ShoppingBag,
  RefreshCw,
} from "lucide-react";
import { IProduct } from "@/types";

export default function DashboardPage() {
  const [stats, setStats] = useState<{
    totalSales: number;
    totalOrders: number;
    totalProducts: number;
    lowStockCount: number;
    lowStockProducts: IProduct[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Re-usable load function for refresh button
  const loadStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial mount Effect (Fixes cascading setState render warning)
  useEffect(() => {
    let ignore = false;

    const fetchStats = async () => {
      try {
        const res = await fetch("/api/stats");
        const data = await res.json();
        if (!ignore) {
          setStats(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    fetchStats();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-slate-950 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-white flex items-center gap-2 text-balance">
              SUPERMARKET DASHBOARD & REPORTS
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 text-pretty">
              Live metrics for cashier shifts, sales totals, and inventory health
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadStats}
              aria-label="Refresh Dashboard Stats"
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/pos"
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 shadow-md transition-colors"
            >
              <Store className="size-4" /> Open POS Terminal
            </Link>
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Sales */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Total Gross Sales
                </span>
                <div className="text-2xl font-black text-white font-mono mt-1 tabular-nums">
                  ${stats ? stats.totalSales.toFixed(2) : "0.00"}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <DollarSign className="size-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
              <ArrowUpRight className="size-3.5" />
              <span>Real-time POS revenue</span>
            </div>
          </div>

          {/* Orders Count */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Completed Sales
                </span>
                <div className="text-2xl font-black text-white font-mono mt-1 tabular-nums">
                  {stats ? stats.totalOrders : 0}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30">
                <ShoppingCart className="size-5" />
              </div>
            </div>
            <div className="mt-3 text-[11px] text-slate-400">Receipts processed</div>
          </div>

          {/* Active SKUs */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Active Products
                </span>
                <div className="text-2xl font-black text-white font-mono mt-1 tabular-nums">
                  {stats ? stats.totalProducts : 0}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                <Package className="size-5" />
              </div>
            </div>
            <div className="mt-3 text-[11px] text-slate-400">Barcode catalog items</div>
          </div>

          {/* Low Stock Alerts */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Low Stock Alerts
                </span>
                <div className="text-2xl font-black text-amber-400 font-mono mt-1 tabular-nums">
                  {stats ? stats.lowStockCount : 0}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
                <AlertTriangle className="size-5" />
              </div>
            </div>
            <div className="mt-3 text-[11px] text-amber-300">Items below threshold</div>
          </div>
        </div>

        {/* Low Stock Inventory Warnings */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h2 className="font-bold text-sm text-white uppercase tracking-wider">
                Low Stock Threshold Alerts
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold text-emerald-400 hover:underline"
            >
              Manage Catalog →
            </Link>
          </div>

          {stats?.lowStockProducts && stats.lowStockProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {stats.lowStockProducts.map((p) => (
                <div
                  key={p._id}
                  className="p-3 rounded-xl bg-slate-850 border border-amber-500/30 flex items-center justify-between"
                >
                  <div>
                    <span className="font-semibold text-white block">{p.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Barcode: {p.barcode}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono font-bold text-xs">
                      {p.stockQuantity} left
                    </span>
                    <span className="block text-[9px] text-slate-500 mt-0.5">
                      Min: {p.minStockAlert}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4">
              All inventory levels are healthy! No items are currently below their minimum threshold.
            </p>
          )}
        </div>

        {/* Quick Operations Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/pos"
            className="p-4 rounded-xl bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-500/30 hover:border-emerald-500 flex items-center gap-3 transition-all group"
          >
            <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400 group-hover:scale-110 transition-transform">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Cashier Terminal</h3>
              <p className="text-xs text-slate-400">Launch rapid checkout & scan interface</p>
            </div>
          </Link>

          <Link
            href="/products"
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-sky-500/50 flex items-center gap-3 transition-colors group"
          >
            <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400 group-hover:scale-105 transition-transform">
              <ShoppingBag className="size-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Stock & Barcodes</h3>
              <p className="text-xs text-slate-400 text-pretty">Add products, edit prices, print shelf tags</p>
            </div>
          </Link>

          <Link
            href="/categories"
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 flex items-center gap-3 transition-colors group"
          >
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:scale-105 transition-transform">
              <Layers className="size-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Department Categories</h3>
              <p className="text-xs text-slate-400 text-pretty">Manage tax categories and product groups</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}