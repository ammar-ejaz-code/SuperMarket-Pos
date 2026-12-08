"use client";

import React, { useState, useEffect } from "react";
import {
  Banknote,
  Clock,
  ArrowDownRight,
  ArrowUpRight,
  Lock,
  Unlock,
  AlertCircle,
  CheckCircle2,
  Receipt,
  PlusCircle,
  MinusCircle,
  RefreshCw,
  Printer,
  Calendar,
  AlertTriangle,
  History,
  Coins,
  ShieldCheck,
  X,
} from "lucide-react";
import { ICashShift, ICashTransaction, ICashDenominations } from "@/types";

export default function CashDrawerPage() {
  const [activeShift, setActiveShift] = useState<ICashShift | null>(null);
  const [shiftHistory, setShiftHistory] = useState<ICashShift[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedHistoryShift, setSelectedHistoryShift] = useState<ICashShift | null>(null);

  // Modals
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showTxModal, setShowTxModal] = useState<"CASH_IN" | "CASH_OUT" | null>(null);
  const [showZReportModal, setShowZReportModal] = useState<ICashShift | null>(null);

  // Open Shift Form State
  const [openFloat, setOpenFloat] = useState<string>("200");
  const [openDenoms, setOpenDenoms] = useState<ICashDenominations>({
    hundreds: 0,
    fifties: 2,
    twenties: 3,
    tens: 3,
    fives: 2,
    ones: 0,
    coins: 0,
  });

  // Close Shift Form State
  const [closeActualCash, setCloseActualCash] = useState<string>("");
  const [closeNotes, setCloseNotes] = useState<string>("");
  const [closeDenoms, setCloseDenoms] = useState<ICashDenominations>({
    hundreds: 0,
    fifties: 0,
    twenties: 0,
    tens: 0,
    fives: 0,
    ones: 0,
    coins: 0,
  });
  const [useDenomCounter, setUseDenomCounter] = useState(false);

  // Transaction (In/Out) Form State
  const [txAmount, setTxAmount] = useState<string>("");
  const [txReason, setTxReason] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const calculateDenomTotal = (denoms: ICashDenominations) => {
    return (
      (denoms.hundreds || 0) * 100 +
      (denoms.fifties || 0) * 50 +
      (denoms.twenties || 0) * 20 +
      (denoms.tens || 0) * 10 +
      (denoms.fives || 0) * 5 +
      (denoms.ones || 0) * 1 +
      (denoms.coins || 0)
    );
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [activeRes, histRes] = await Promise.all([
        fetch("/api/cash-drawer?action=active"),
        fetch("/api/cash-drawer?action=list"),
      ]);
      const activeData = await activeRes.json();
      const histData = await histRes.json();

      setActiveShift(activeData.shift || null);
      if (histData.shifts) setShiftHistory(histData.shifts);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update openFloat when denominations change
  const handleOpenDenomChange = (key: keyof ICashDenominations, val: number) => {
    const updated = { ...openDenoms, [key]: Math.max(0, val) };
    setOpenDenoms(updated);
    setOpenFloat(calculateDenomTotal(updated).toFixed(2));
  };

  // Update closeActualCash when closing denominations change
  const handleCloseDenomChange = (key: keyof ICashDenominations, val: number) => {
    const updated = { ...closeDenoms, [key]: Math.max(0, val) };
    setCloseDenoms(updated);
    setCloseActualCash(calculateDenomTotal(updated).toFixed(2));
  };

  const handleOpenShift = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    const floatNum = parseFloat(openFloat);
    if (isNaN(floatNum) || floatNum < 0) {
      setActionError("Please enter a valid starting float amount.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/cash-drawer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "open",
          startingFloat: floatNum,
          denominations: openDenoms,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to open shift");

      setShowOpenModal(false);
      loadData();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecordTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showTxModal) return;
    setActionError(null);

    const amt = parseFloat(txAmount);
    if (isNaN(amt) || amt <= 0) {
      setActionError("Please enter an amount greater than 0.");
      return;
    }
    if (!txReason.trim()) {
      setActionError("Please enter a reason or description for this cash movement.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/cash-drawer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "transaction",
          shiftId: activeShift?._id,
          type: showTxModal,
          amount: amt,
          reason: txReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to record cash transaction");

      setShowTxModal(null);
      setTxAmount("");
      setTxReason("");
      loadData();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;
    setActionError(null);

    const countAmt = parseFloat(closeActualCash);
    if (isNaN(countAmt) || countAmt < 0) {
      setActionError("Please enter the total counted cash in the drawer.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/cash-drawer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "close",
          shiftId: activeShift._id,
          actualCash: countAmt,
          closingDenominations: useDenomCounter ? closeDenoms : undefined,
          closingNotes: closeNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to close cash drawer shift");

      setShowCloseModal(false);
      setShowZReportModal(data.shift);
      setCloseActualCash("");
      setCloseNotes("");
      loadData();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentVariance = activeShift && closeActualCash !== ""
    ? Number((parseFloat(closeActualCash || "0") - activeShift.expectedCash).toFixed(2))
    : 0;

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Banknote className="size-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white flex items-center gap-2 text-balance">
                Cash Management & Drawer Shifts
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  Phase 3
                </span>
              </h1>
              <p className="text-xs text-slate-400 text-pretty">
                Opening floats, cash-in/out reconciliation, discrepancy tracking, and End-of-Day Z-Reports
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Refresh</span>
          </button>

          {!activeShift ? (
            <button
              onClick={() => {
                setActionError(null);
                setShowOpenModal(true);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 hover:brightness-110 active:scale-95 transition-all"
            >
              <Unlock className="w-4 h-4" />
              <span>Open Cash Shift</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setActionError(null);
                setCloseActualCash(activeShift.expectedCash.toFixed(2));
                setShowCloseModal(true);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-bold text-xs shadow-lg shadow-rose-600/25 hover:brightness-110 active:scale-95 transition-all"
            >
              <Lock className="w-4 h-4" />
              <span>Close Shift & Z-Report</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Shift Showcase Card */}
      {activeShift ? (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-2xl p-6 lg:p-8">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-800/80 pb-6 mb-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
                  Active Drawer Shift: {activeShift.shiftNumber}
                </span>
              </div>
              <h2 className="text-xl font-black text-white">
                Cashier: <span className="text-emerald-400">{activeShift.cashierName}</span>
              </h2>
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Opened: {new Date(activeShift.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
                <span>•</span>
                <span>Drawer #1 (Main Retail Counter)</span>
              </div>
            </div>

            {/* Quick Shift Cash-In / Cash-Out Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setActionError(null);
                  setShowTxModal("CASH_IN");
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-emerald-400 border border-emerald-500/20 text-xs font-bold transition-all shadow-md"
              >
                <ArrowDownRight className="w-4 h-4 text-emerald-400" />
                <span>Cash-In (Deposit)</span>
              </button>

              <button
                onClick={() => {
                  setActionError(null);
                  setShowTxModal("CASH_OUT");
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-amber-400 border border-amber-500/20 text-xs font-bold transition-all shadow-md"
              >
                <ArrowUpRight className="w-4 h-4 text-amber-400" />
                <span>Cash-Out (Pay-Out)</span>
              </button>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            
            {/* Starting Float */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/60">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Opening Float
              </span>
              <span className="text-xl font-black text-white">
                Rs. {activeShift.startingFloat.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Starting cash float</span>
            </div>

            {/* Total Cash Sales */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-emerald-900/30">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
                + Cash Sales
              </span>
              <span className="text-xl font-black text-emerald-400">
                +Rs. {activeShift.totalCashSales.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Inflow from POS sales</span>
            </div>

            {/* Cash Refunds */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-rose-900/30">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-rose-400 mb-1">
                - Cash Refunds
              </span>
              <span className="text-xl font-black text-rose-400">
                -Rs. {activeShift.totalCashRefunds.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Returns paid out</span>
            </div>

            {/* Cash In */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-blue-900/30">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-400 mb-1">
                + Pay-Ins
              </span>
              <span className="text-xl font-black text-blue-400">
                +Rs. {activeShift.totalCashIn.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Change replenishments</span>
            </div>

            {/* Cash Out */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-amber-900/30">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                - Pay-Outs
              </span>
              <span className="text-xl font-black text-amber-400">
                -Rs. {activeShift.totalCashOut.toFixed(2)}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">Safe drops & petty cash</span>
            </div>

            {/* Live Expected Cash */}
            <div className="p-4 rounded-2xl bg-gradient-to-tr from-emerald-950/60 to-slate-900 border border-emerald-500/40 shadow-inner">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
                Expected In Drawer
              </span>
              <span className="text-2xl font-black text-emerald-300">
                Rs. {activeShift.expectedCash.toFixed(2)}
              </span>
              <span className="block text-[10px] text-emerald-400/70 mt-1 font-semibold">
                Live calculated balance
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* No Active Shift Banner */
        <div className="rounded-3xl bg-slate-900/60 border border-dashed border-slate-800 p-8 text-center flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Lock className="w-8 h-8" />
          </div>
          <div className="max-w-md">
            <h3 className="text-lg font-bold text-white">Cash Drawer Currently Closed</h3>
            <p className="text-xs text-slate-400 mt-1">
              There is no active cash drawer shift open. Open a shift with a starting float to begin cash transactions and POS cashier billing.
            </p>
          </div>
          <button
            onClick={() => {
              setActionError(null);
              setShowOpenModal(true);
            }}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-500 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition-all"
          >
            <Unlock className="w-4 h-4" />
            <span>Open Cash Drawer Shift</span>
          </button>
        </div>
      )}

      {/* Main Content: Shift Activity & History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 Cols): Active Shift Live Cash Transactions Stream */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm text-white">Live Drawer Transactions Feed</h3>
              </div>
              <span className="text-xs text-slate-400">
                {activeShift?.transactions.length || 0} events in active shift
              </span>
            </div>

            {activeShift && activeShift.transactions.length > 0 ? (
              <div className="divide-y divide-slate-800/60 max-h-[480px] overflow-y-auto pr-2 space-y-1">
                {activeShift.transactions.slice().reverse().map((tx) => {
                  const isPositive = tx.type === "OPENING_FLOAT" || tx.type === "SALE" || tx.type === "CASH_IN";
                  return (
                    <div key={tx.id} className="py-3 flex items-center justify-between text-xs hover:bg-slate-800/30 px-2 rounded-xl transition-colors">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isPositive
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          }`}
                        >
                          {isPositive ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                        </div>
                        <div>
                          <div className="font-bold text-white flex items-center gap-2">
                            <span>{tx.reason}</span>
                            <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded bg-slate-800 text-slate-400">
                              {tx.type}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                            <span>By: {tx.performedBy}</span>
                            {tx.referenceId && <span>• Ref: {tx.referenceId}</span>}
                            <span>• {new Date(tx.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`font-mono font-black text-sm ${isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                          {isPositive ? "+" : "-"}Rs. {tx.amount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                No transactions recorded yet in this shift.
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): Past Shift History & Z-Reports */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm text-white">Closed Shifts & Z-Reports</h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">
                {shiftHistory.filter((s) => s.status === "CLOSED").length} Closed
              </span>
            </div>

            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {shiftHistory
                .filter((s) => s.status === "CLOSED")
                .map((shift) => {
                  const isBalanced = (shift.difference || 0) === 0;
                  const isOver = (shift.difference || 0) > 0;
                  return (
                    <div
                      key={shift._id}
                      onClick={() => setSelectedHistoryShift(shift)}
                      className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-bold text-white group-hover:text-emerald-400 transition-colors">
                          {shift.shiftNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-full border ${
                            isBalanced
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : isOver
                              ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                              : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                          }`}
                        >
                          {isBalanced ? "Balanced" : isOver ? `+${shift.difference} Over` : `${shift.difference} Short`}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 flex items-center justify-between">
                        <span>{shift.cashierName}</span>
                        <span className="font-mono text-white font-bold">
                          Actual: Rs. {shift.actualCash?.toFixed(2)}
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between">
                        <span>{new Date(shift.startTime).toLocaleDateString()}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowZReportModal(shift);
                          }}
                          className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Z-Report</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

              {shiftHistory.filter((s) => s.status === "CLOSED").length === 0 && (
                <div className="py-8 text-center text-xs text-slate-400">
                  No closed shifts recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================= MODAL: OPEN SHIFT ================= */}
      {showOpenModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <Unlock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-white text-base">Open Cash Drawer Shift</h3>
                  <p className="text-xs text-slate-400">Input opening float and starting bill denominations</p>
                </div>
              </div>
              <button onClick={() => setShowOpenModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleOpenShift} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Total Starting Cash Float (PKR)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">Rs.</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={openFloat}
                    onChange={(e) => setOpenFloat(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold text-base focus:border-emerald-500 focus:outline-none"
                    placeholder="200.00"
                  />
                </div>
              </div>

              {/* Denomination Counter Accordion / Inputs */}
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-amber-400" />
                    Bill & Coin Breakdown (Optional)
                  </span>
                  <span className="font-mono text-emerald-400 font-bold">
                    Count: Rs. {calculateDenomTotal(openDenoms).toFixed(2)}
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 text-xs">
                  {[
                    { label: "Rs. 100 Notes", key: "hundreds" as const },
                    { label: "Rs. 50 Notes", key: "fifties" as const },
                    { label: "Rs. 20 Notes", key: "twenties" as const },
                    { label: "Rs. 10 Notes", key: "tens" as const },
                    { label: "Rs. 5 Notes/Coins", key: "fives" as const },
                    { label: "Rs. 1 Coins", key: "ones" as const },
                    { label: "Coins (Rs.)", key: "coins" as const, step: 1 },
                  ].map((denom) => (
                    <div key={denom.key} className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                      <span className="block text-[10px] text-slate-400 mb-1">{denom.label}</span>
                      <input
                        type="number"
                        min="0"
                        step={denom.step || 1}
                        value={openDenoms[denom.key] || 0}
                        onChange={(e) => handleOpenDenomChange(denom.key, parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-950 text-white font-mono font-bold text-xs p-1.5 rounded-lg border border-slate-800 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOpenModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 hover:brightness-110 disabled:opacity-50"
                >
                  {isSubmitting ? "Opening..." : "Confirm & Open Shift"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: RECORD CASH-IN / CASH-OUT ================= */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    showTxModal === "CASH_IN"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-amber-500/10 text-amber-400"
                  }`}
                >
                  {showTxModal === "CASH_IN" ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-black text-white text-base">
                    {showTxModal === "CASH_IN" ? "Record Cash-In (Deposit)" : "Record Cash-Out (Pay-Out)"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {showTxModal === "CASH_IN" ? "Add small bills/coins replenishment to drawer" : "Petty cash withdrawal or safe drop"}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowTxModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleRecordTransaction} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Amount (PKR)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">Rs.</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold text-base focus:border-emerald-500 focus:outline-none"
                    placeholder="50.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Reason / Description</label>
                <input
                  type="text"
                  value={txReason}
                  onChange={(e) => setTxReason(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-emerald-500 focus:outline-none"
                  placeholder={
                    showTxModal === "CASH_IN"
                      ? "e.g., Rs. 10 and Rs. 50 change replenishment"
                      : "e.g., Midday safe drop / Store janitorial supplies"
                  }
                />
              </div>

              {/* Quick suggestions */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(showTxModal === "CASH_IN"
                  ? ["Change replenishment", "Float top-up", "Manager deposit"]
                  : ["Safe drop", "Petty cash: cleaning", "Petty cash: lunch", "Vendor COD"]
                ).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => setTxReason(sug)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-[10px] font-semibold text-slate-300 hover:text-white"
                  >
                    {sug}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTxModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-5 py-2 rounded-xl font-bold text-xs shadow-lg disabled:opacity-50 ${
                    showTxModal === "CASH_IN"
                      ? "bg-emerald-500 text-slate-950 shadow-emerald-500/20 hover:brightness-110"
                      : "bg-amber-500 text-slate-950 shadow-amber-500/20 hover:brightness-110"
                  }`}
                >
                  {isSubmitting ? "Recording..." : `Confirm ${showTxModal === "CASH_IN" ? "Cash-In" : "Cash-Out"}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CLOSE SHIFT ================= */}
      {showCloseModal && activeShift && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-white text-base">Close Shift & Reconcile Drawer</h3>
                  <p className="text-xs text-slate-400">Shift {activeShift.shiftNumber} • {activeShift.cashierName}</p>
                </div>
              </div>
              <button onClick={() => setShowCloseModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Reconciliation Comparison Card */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">Expected Cash Balance:</span>
                <span className="font-mono font-bold text-white text-sm">
                  Rs. {activeShift.expectedCash.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-semibold">Counted Actual Cash:</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  Rs. {parseFloat(closeActualCash || "0").toFixed(2)}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">Variance / Discrepancy:</span>
                <span
                  className={`font-mono font-black text-sm px-2.5 py-0.5 rounded-lg ${
                    currentVariance === 0
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                      : currentVariance > 0
                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                      : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                  }`}
                >
                  {currentVariance === 0 ? "Exact Match (Rs. 0.00)" : currentVariance > 0 ? `+Rs. ${currentVariance.toFixed(2)} OVER` : `-Rs. ${Math.abs(currentVariance).toFixed(2)} SHORT`}
                </span>
              </div>
            </div>

            <form onSubmit={handleCloseShift} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-300">Total Counted Cash (PKR)</label>
                  <button
                    type="button"
                    onClick={() => setUseDenomCounter(!useDenomCounter)}
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 font-bold"
                  >
                    {useDenomCounter ? "Simple Amount Mode" : "Use Denominations Counter"}
                  </button>
                </div>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">Rs.</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={closeActualCash}
                    onChange={(e) => setCloseActualCash(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold text-base focus:border-rose-500 focus:outline-none"
                    placeholder="320.40"
                  />
                </div>
              </div>

              {/* Denominations breakdown if enabled */}
              {useDenomCounter && (
                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                  <span className="block text-xs font-bold text-slate-300">Count by Denomination:</span>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 text-xs">
                    {[
                      { label: "Rs. 100 Notes", key: "hundreds" as const },
                      { label: "Rs. 50 Notes", key: "fifties" as const },
                      { label: "Rs. 20 Notes", key: "twenties" as const },
                      { label: "Rs. 10 Notes", key: "tens" as const },
                      { label: "Rs. 5 Notes/Coins", key: "fives" as const },
                      { label: "Rs. 1 Coins", key: "ones" as const },
                      { label: "Coins (Rs.)", key: "coins" as const, step: 1 },
                    ].map((denom) => (
                      <div key={denom.key} className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                        <span className="block text-[10px] text-slate-400 mb-1">{denom.label}</span>
                        <input
                          type="number"
                          min="0"
                          step={denom.step || 1}
                          value={closeDenoms[denom.key] || 0}
                          onChange={(e) => handleCloseDenomChange(denom.key, parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-950 text-white font-mono font-bold text-xs p-1.5 rounded-lg border border-slate-800 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Shift Closing Notes (Optional)</label>
                <textarea
                  value={closeNotes}
                  onChange={(e) => setCloseNotes(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:border-rose-500 focus:outline-none"
                  placeholder="e.g., Handed over to evening cashier. Drawer balanced."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCloseModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs shadow-lg shadow-rose-600/20 hover:brightness-110 disabled:opacity-50"
                >
                  {isSubmitting ? "Closing Shift..." : "Finalize & Print Z-Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: PRINTABLE Z-REPORT / SHIFT SUMMARY ================= */}
      {(showZReportModal || selectedHistoryShift) && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-black uppercase text-emerald-400">Shift Z-Report Summary</span>
              <button
                onClick={() => {
                  setShowZReportModal(null);
                  setSelectedHistoryShift(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated 80mm Thermal Slip for Shift Closure */}
            {(() => {
              const s = showZReportModal || selectedHistoryShift!;
              return (
                <div className="p-4 rounded-2xl bg-white text-slate-900 font-mono text-xs space-y-3 shadow-inner">
                  <div className="text-center space-y-0.5 border-b border-dashed border-slate-400 pb-2">
                    <p className="font-black text-sm uppercase tracking-tight">SUPERMARKET POS</p>
                    <p className="text-[10px] text-slate-600">END OF DAY / SHIFT Z-REPORT</p>
                    <p className="text-[9px] text-slate-500">Terminal: Counter #01</p>
                  </div>

                  <div className="text-[10px] space-y-1 border-b border-dashed border-slate-300 pb-2">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Shift Number:</span>
                      <span className="font-bold">{s.shiftNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Cashier:</span>
                      <span className="font-bold">{s.cashierName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Opened:</span>
                      <span>{new Date(s.startTime).toLocaleString()}</span>
                    </div>
                    {s.endTime && (
                      <div className="flex justify-between">
                        <span className="text-slate-600">Closed:</span>
                        <span>{new Date(s.endTime).toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] space-y-1.5 border-b border-dashed border-slate-300 pb-2">
                    <div className="flex justify-between">
                      <span>Starting Float:</span>
                      <span>Rs. {s.startingFloat.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-emerald-700">
                      <span>Total Cash Sales:</span>
                      <span>+Rs. {s.totalCashSales.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-rose-700">
                      <span>Total Cash Refunds:</span>
                      <span>-Rs. {s.totalCashRefunds.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Cash-In:</span>
                      <span>+Rs. {s.totalCashIn.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Cash-Out:</span>
                      <span>-Rs. {s.totalCashOut.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="text-xs space-y-1 border-b border-dashed border-slate-400 pb-2">
                    <div className="flex justify-between font-bold">
                      <span>Expected Cash:</span>
                      <span>Rs. {s.expectedCash.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-black text-sm">
                      <span>Actual Counted:</span>
                      <span>Rs. {(s.actualCash ?? s.expectedCash).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold pt-1">
                      <span>Variance:</span>
                      <span className={(s.difference || 0) < 0 ? "text-rose-700 font-black" : "text-emerald-700 font-black"}>
                        {(s.difference || 0) >= 0 ? "+" : "-"}Rs. {Math.abs(s.difference || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {s.closingNotes && (
                    <p className="text-[10px] text-slate-600 italic">
                      Notes: {s.closingNotes}
                    </p>
                  )}

                  <div className="text-center pt-2 text-[9px] text-slate-500 border-t border-dashed border-slate-300">
                    Shift Verified & Reconciled • SuperMarket POS
                  </div>
                </div>
              );
            })()}

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => {
                  setShowZReportModal(null);
                  setSelectedHistoryShift(null);
                }}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300 hover:bg-slate-700"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 hover:brightness-110"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Z-Report</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
