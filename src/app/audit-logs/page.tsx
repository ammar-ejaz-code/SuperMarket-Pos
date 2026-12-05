"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Search,
  Filter,
  RefreshCw,
  Clock,
  AlertTriangle,
  Info,
  ShieldAlert,
  Terminal,
  User,
  Eye,
  X,
  Store,
  Banknote,
  TrendingDown,
  Activity,
  Layers,
  Truck,
  Undo2,
  Lock,
} from "lucide-react";
import { IAuditLog, AuditModule, AuditSeverity } from "@/types";

const MODULE_META: Record<
  AuditModule,
  { label: string; icon: React.ElementType; color: string; border: string }
> = {
  POS:       { label: "POS Sales",    icon: Store,        color: "text-emerald-400 bg-emerald-500/10", border: "border-emerald-500/20" },
  CASH:      { label: "Cash Drawer",  icon: Banknote,     color: "text-teal-400 bg-teal-500/10",       border: "border-teal-500/20" },
  EXPENSE:   { label: "Expenses",     icon: TrendingDown, color: "text-amber-400 bg-amber-500/10",    border: "border-amber-500/20" },
  INVENTORY: { label: "Inventory",    icon: Activity,     color: "text-blue-400 bg-blue-500/10",       border: "border-blue-500/20" },
  PURCHASE:  { label: "Procurement",  icon: Truck,        color: "text-sky-400 bg-sky-500/10",         border: "border-sky-500/20" },
  RETURNS:   { label: "Returns",      icon: Undo2,        color: "text-rose-400 bg-rose-500/10",       border: "border-rose-500/20" },
  CATALOG:   { label: "Catalog",      icon: Layers,       color: "text-indigo-400 bg-indigo-500/10",   border: "border-indigo-500/20" },
  AUTH:      { label: "Auth / Roles", icon: User,         color: "text-cyan-400 bg-cyan-500/10",       border: "border-cyan-500/20" },
  SYSTEM:    { label: "System Core",  icon: Terminal,     color: "text-slate-400 bg-slate-500/10",     border: "border-slate-500/20" },
};

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<IAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState<string>("ALL");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [selectedLog, setSelectedLog] = useState<IAuditLog | null>(null);

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/audit-logs?limit=200");
      const data = await res.json();
      if (data.logs) setLogs(data.logs);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filtered = logs.filter((log) => {
    const matchesSearch =
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      log.userName.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      (log.entityId && log.entityId.toLowerCase().includes(search.toLowerCase()));

    const matchesModule = moduleFilter === "ALL" || log.module === moduleFilter;
    const matchesSeverity = severityFilter === "ALL" || log.severity === severityFilter;

    return matchesSearch && matchesModule && matchesSeverity;
  });

  const criticalCount = logs.filter((l) => l.severity === "CRITICAL").length;
  const warningCount = logs.filter((l) => l.severity === "WARNING").length;

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <ShieldCheck className="size-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2 text-balance">
              System Audit Logs & Activity Trail
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                Phase 3
              </span>
            </h1>
            <p className="text-xs text-slate-400 text-pretty">
              Immutable event log tracking drawer shifts, expenses, POS sales, refunds, price edits, and staff actions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadLogs}
            disabled={isLoading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm"
          >
            <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin text-indigo-400" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between shadow-sm">
          <div>
            <span className="block text-[10px] font-bold uppercase text-slate-400">
              Total Logged Events
            </span>
            <span className="text-2xl font-black text-white tabular-nums">{logs.length} Actions</span>
          </div>
          <div className="size-10 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400">
            <Terminal className="size-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-amber-900/40 flex items-center justify-between shadow-sm">
          <div>
            <span className="block text-[10px] font-bold uppercase text-amber-400">
              Warning Alerts
            </span>
            <span className="text-2xl font-black text-amber-400 tabular-nums">{warningCount} Events</span>
          </div>
          <div className="size-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
            <AlertTriangle className="size-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-rose-900/40 flex items-center justify-between shadow-sm">
          <div>
            <span className="block text-[10px] font-bold uppercase text-rose-400">
              Critical Integrity Events
            </span>
            <span className="text-2xl font-black text-rose-400 tabular-nums">{criticalCount} Events</span>
          </div>
          <div className="size-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
            <ShieldAlert className="size-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by action, user, entity ID, description..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          
          {/* Severity Filter */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
            {["ALL", "INFO", "WARNING", "CRITICAL"].map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-2.5 py-1 rounded-lg font-bold text-[10px] transition-colors ${
                  severityFilter === sev
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          {/* Module Filter Chips */}
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-bold focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Modules</option>
            {(Object.keys(MODULE_META) as AuditModule[]).map((m) => (
              <option key={m} value={m}>
                {MODULE_META[m].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Audit Trail Stream Table */}
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-950/60 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">User / Operator</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Event Details</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((log) => {
                const meta = MODULE_META[log.module] || MODULE_META.SYSTEM;
                const Icon = meta.icon;
                return (
                  <tr key={log._id} className="hover:bg-slate-800/30 transition-colors">
                    
                    {/* Timestamp */}
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      <span className="block text-[9px] text-slate-500">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    {/* Module */}
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-[10px] font-bold ${meta.color} ${meta.border}`}>
                        <Icon className="size-3" />
                        {meta.label}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 font-mono font-bold text-white text-[11px]">
                      {log.action}
                    </td>

                    {/* Operator */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-bold text-white block">{log.userName}</span>
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {log.userRole}
                      </span>
                    </td>

                    {/* Severity */}
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 text-[9px] font-black uppercase rounded-full border ${
                          log.severity === "CRITICAL"
                            ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                            : log.severity === "WARNING"
                            ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                            : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        }`}
                      >
                        {log.severity}
                      </span>
                    </td>

                    {/* Details */}
                    <td className="py-3 px-4 max-w-md">
                      <p className="text-slate-200 text-xs truncate">{log.details}</p>
                      {log.entityId && (
                        <span className="text-[10px] font-mono text-indigo-400 mt-0.5 block tabular-nums">
                          Entity: {log.entityId}
                        </span>
                      )}
                    </td>

                    {/* Inspect Action */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                        aria-label="Inspect Event Details"
                        title="Inspect Event"
                      >
                        <Eye className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No audit records found matching the current search filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL: AUDIT EVENT INSPECTOR ================= */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-indigo-400" />
                <h3 className="font-bold text-white text-base">Audit Event Inspector</h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
                aria-label="Close Inspector Dialog"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Action</span>
                  <span className="font-mono font-bold text-white text-sm">{selectedLog.action}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Module</span>
                  <span className="font-bold text-indigo-400">{selectedLog.module}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Operator</span>
                  <span className="font-semibold text-white">{selectedLog.userName} ({selectedLog.userRole})</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">IP Address</span>
                  <span className="font-mono text-slate-300">{selectedLog.ipAddress || "127.0.0.1"}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Timestamp</span>
                  <span className="font-mono text-slate-300">{new Date(selectedLog.createdAt).toUTCString()}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold mb-1">Details Summary</span>
                <p className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-white font-medium">
                  {selectedLog.details}
                </p>
              </div>

              {selectedLog.entityId && (
                <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-400">Target Entity:</span>
                  <span className="font-mono font-bold text-emerald-400">{selectedLog.entityId}</span>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-700"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
