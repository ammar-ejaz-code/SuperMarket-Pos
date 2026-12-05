"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Store, Lock, User, ShieldCheck, AlertCircle, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      router.push("/pos");
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  const quickFill = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-dvh bg-slate-950 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="size-14 mx-auto rounded-2xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black shadow-lg">
            <Store className="size-7 text-slate-950" />
          </div>
          <h1 className="text-2xl font-black text-white text-balance">
            SUPERMARKET <span className="text-emerald-400">POS</span>
          </h1>
          <p className="text-xs text-slate-400 text-pretty">
            Retail Point of Sale & Inventory Terminal
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="size-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Username</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter cashier/admin username"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-sm transition-colors shadow-md flex items-center justify-center gap-2 mt-2"
          >
            <span>{isLoading ? "Signing In..." : "Sign In to Terminal"}</span>
            <ArrowRight className="size-4" />
          </button>
        </form>

        {/* Quick Demo Credentials */}
        <div className="pt-4 border-t border-slate-800 text-xs space-y-2">
          <div className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase text-[10px]">
            <ShieldCheck className="size-3.5 text-emerald-400" />
            <span>Quick Login Profiles</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => quickFill("cashier", "cashier123")}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700 text-slate-200 text-center transition-colors"
            >
              <div className="font-bold text-emerald-400">Cashier</div>
              <div className="text-[10px] text-slate-400 font-mono tabular-nums">cashier123</div>
            </button>
            <button
              type="button"
              onClick={() => quickFill("admin", "admin123")}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700 text-slate-200 text-center transition-colors"
            >
              <div className="font-bold text-sky-400">Admin</div>
              <div className="text-[10px] text-slate-400 font-mono tabular-nums">admin123</div>
            </button>
            <button
              type="button"
              onClick={() => quickFill("manager", "manager123")}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700 text-slate-200 text-center transition-colors"
            >
              <div className="font-bold text-blue-400">Manager</div>
              <div className="text-[10px] text-slate-400 font-mono tabular-nums">manager123</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
