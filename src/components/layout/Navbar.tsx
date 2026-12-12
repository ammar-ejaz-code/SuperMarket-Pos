"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Store,
  FileText,
  Banknote,
  ShoppingBag,
  Layers,
  Activity,
  Truck,
  ClipboardList,
  Undo2,
  TrendingDown,
  BarChart3,
  ShieldCheck,
  LayoutDashboard,
  LogOut,
  Database,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  User,
  Sparkles,
  Package,
  Boxes,
  PieChart,
} from "lucide-react";
import { ISessionUser, UserRole } from "@/types";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState<ISessionUser | null>(null);
  const [dbStatus, setDbStatus] = useState<{ mode: "mongodb" | "memory"; connected: boolean }>({
    mode: "memory",
    connected: false,
  });

  // Dropdown states
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showInventoryMenu, setShowInventoryMenu] = useState(false);
  const [showFinanceMenu, setShowFinanceMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Click outside refs
  const roleMenuRef = useRef<HTMLDivElement>(null);
  const inventoryMenuRef = useRef<HTMLDivElement>(null);
  const financeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (roleMenuRef.current && !roleMenuRef.current.contains(target)) {
        setShowRoleMenu(false);
      }
      if (inventoryMenuRef.current && !inventoryMenuRef.current.contains(target)) {
        setShowInventoryMenu(false);
      }
      if (financeMenuRef.current && !financeMenuRef.current.contains(target)) {
        setShowFinanceMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Prevent scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [mobileOpen]);

  // Fetch current user & system DB status
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setCurrentUser(data.user);
        } else {
          setCurrentUser({
            userId: "user_cashier",
            username: "cashier",
            name: "Sarah (Cashier)",
            role: "CASHIER",
          });
        }
      })
      .catch(() => {});

    fetch("/api/system/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((status) => {
        if (status) setDbStatus(status);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCurrentUser(null);
    router.push("/login");
  };

  const switchRole = async (targetRole: UserRole, username: string, name: string) => {
    setShowRoleMenu(false);
    try {
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password: `${username}123` }),
      });
      setCurrentUser({ userId: `user_${username}`, username, name, role: targetRole });
      router.refresh();
    } catch {
      // ignore
    }
  };

  const userRole = currentUser?.role || "CASHIER";

  // Grouped Navigation Structures
  const directLinks = [
    { href: "/pos", label: "POS", icon: Store, roles: ["ADMIN", "CASHIER", "MANAGER"], highlight: true },
    { href: "/orders", label: "Sales", icon: FileText, roles: ["ADMIN", "CASHIER", "MANAGER"] },
    { href: "/cash-drawer", label: "Drawer", icon: Banknote, roles: ["ADMIN", "CASHIER", "MANAGER"] },
  ];

  const inventoryLinks = [
    { href: "/products", label: "Products Catalog", desc: "Barcodes, SKUs & retail pricing", icon: ShoppingBag, roles: ["ADMIN", "MANAGER"] },
    { href: "/categories", label: "Categories & Tax", desc: "Departments and GST percentages", icon: Layers, roles: ["ADMIN", "MANAGER"] },
    { href: "/inventory", label: "Stock & Movements", desc: "Stock ledger & manual adjustments", icon: Activity, roles: ["ADMIN", "MANAGER"] },
    { href: "/suppliers", label: "Merchandise Vendors", desc: "Suppliers & wholesale delivery", icon: Truck, roles: ["ADMIN", "MANAGER"] },
    { href: "/purchase-orders", label: "Purchase Orders", desc: "Orders & shipment receiving", icon: ClipboardList, roles: ["ADMIN", "MANAGER"] },
    { href: "/returns", label: "Returns & Refunds", desc: "Invoice lookups & cash refunds", icon: Undo2, roles: ["ADMIN", "CASHIER", "MANAGER"] },
  ];

  const financeLinks = [
    { href: "/reports", label: "Financial Reports", desc: "P&L, COGS profit margins & inventory valuation", icon: BarChart3, roles: ["ADMIN", "MANAGER"] },
    { href: "/expenses", label: "Operating Expenses", desc: "Store utilities, supplies & petty cash", icon: TrendingDown, roles: ["ADMIN", "MANAGER"] },
    { href: "/dashboard", label: "Store Analytics", desc: "High-level summary metrics & alerts", icon: LayoutDashboard, roles: ["ADMIN", "MANAGER"] },
    { href: "/audit-logs", label: "Audit Logs", desc: "Security trail & cashier event history", icon: ShieldCheck, roles: ["ADMIN"] },
  ];

  const isInventoryActive = inventoryLinks.some(
    (l) => pathname === l.href || pathname?.startsWith(`${l.href}/`)
  );
  const isFinanceActive = financeLinks.some(
    (l) => pathname === l.href || pathname?.startsWith(`${l.href}/`)
  );

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-rose-500/15 text-rose-400 border-rose-500/30";
      case "MANAGER":
        return "bg-amber-500/15 text-amber-400 border-amber-500/30";
      default:
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-slate-950/90 backdrop-blur-2xl border-b border-slate-800/80 text-white shadow-2xl">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Left: Brand + Navigation Bar */}
          <div className="flex items-center gap-3 xl:gap-6 min-w-0">
            
            {/* Logo */}
            <Link href="/pos" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 p-0.5 shadow-md shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all duration-300">
                <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                  <Store className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 group-hover:rotate-6 transition-transform" />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm sm:text-base font-black tracking-tight text-white whitespace-nowrap">
                    SUPERMARKET <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">POS</span>
                  </span>
                  <span className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded bg-slate-800 text-emerald-400 border border-slate-700">
                    v3.0
                  </span>
                </div>
                <span className="hidden md:block text-[9px] uppercase font-bold tracking-wider text-slate-400 leading-tight">
                  Retail Terminal Suite
                </span>
              </div>
            </Link>

            {/* Desktop Navigation (Optimized width & grouped menus) */}
            <nav className="hidden lg:flex items-center gap-1 bg-slate-900/70 p-1 rounded-2xl border border-slate-800/80 shadow-inner">
              
              {/* Direct Quick Links: POS, Sales, Drawer */}
              {directLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href || pathname?.startsWith(`${link.href}/`);
                const isAllowed = link.roles.includes(userRole);
                if (!isAllowed) return null;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                      link.highlight && !isActive
                        ? "text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20"
                        : isActive
                        ? "bg-slate-800 text-emerald-400 shadow-sm border border-slate-700"
                        : "text-slate-400 hover:text-emerald-400 hover:bg-slate-800"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-emerald-400" : "text-slate-400"}`} />
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3.5 h-0.5 bg-emerald-400 rounded-full shadow-[0_0_8px_#34d399]" />
                    )}
                  </Link>
                );
              })}

              <div className="h-4 w-px bg-slate-800 mx-1" />

              {/* Dropdown 1: Inventory & Supply Chain */}
              <div className="relative" ref={inventoryMenuRef}>
                <button
                  onClick={() => {
                    setShowInventoryMenu(!showInventoryMenu);
                    setShowFinanceMenu(false);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                    isInventoryActive
                      ? "bg-slate-800 text-emerald-400 border border-slate-700"
                      : "text-slate-400 hover:text-emerald-400 hover:bg-slate-800"
                  }`}
                >
                  <Boxes className="w-3.5 h-3.5 text-slate-400" />
                  <span>Inventory & Stock</span>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${showInventoryMenu ? "rotate-180" : ""}`} />
                </button>

                {showInventoryMenu && (
                  <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 text-xs backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 text-[10px] uppercase font-black text-slate-400 tracking-wider border-b border-slate-800 mb-1">
                      Inventory & Procurement
                    </div>
                    {inventoryLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = pathname === link.href || pathname?.startsWith(`${link.href}/`);
                      const isAllowed = link.roles.includes(userRole);
                      if (!isAllowed) return null;

                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setShowInventoryMenu(false)}
                          className={`flex items-start gap-2.5 p-2 rounded-xl transition-all ${
                            isActive
                              ? "bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20"
                              : "text-slate-400 hover:text-emerald-400 hover:bg-slate-800"
                          }`}
                        >
                          <div className={`p-1.5 rounded-lg shrink-0 ${isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800 text-slate-400"}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="font-semibold text-xs leading-snug">{link.label}</div>
                            <div className="text-[10px] text-slate-400 leading-snug mt-0.5">{link.desc}</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Dropdown 2: Finance & Reporting */}
              <div className="relative" ref={financeMenuRef}>
                <button
                  onClick={() => {
                    setShowFinanceMenu(!showFinanceMenu);
                    setShowInventoryMenu(false);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                    isFinanceActive
                      ? "bg-slate-800 text-emerald-400 border border-slate-700"
                      : "text-slate-400 hover:text-emerald-400 hover:bg-slate-800"
                  }`}
                >
                  <PieChart className="w-3.5 h-3.5 text-slate-400" />
                  <span>Reports & Finance</span>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${showFinanceMenu ? "rotate-180" : ""}`} />
                </button>

                {showFinanceMenu && (
                  <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 text-xs backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 text-[10px] uppercase font-black text-slate-400 tracking-wider border-b border-slate-800 mb-1">
                      Finance, Reports & Auditing
                    </div>
                    {financeLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = pathname === link.href || pathname?.startsWith(`${link.href}/`);
                      const isAllowed = link.roles.includes(userRole);
                      if (!isAllowed) return null;

                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setShowFinanceMenu(false)}
                          className={`flex items-start gap-2.5 p-2 rounded-xl transition-all ${
                            isActive
                              ? "bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20"
                              : "text-slate-400 hover:text-emerald-400 hover:bg-slate-800"
                          }`}
                        >
                          <div className={`p-1.5 rounded-lg shrink-0 ${isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800 text-slate-400"}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="font-semibold text-xs leading-snug">{link.label}</div>
                            <div className="text-[10px] text-slate-400 leading-snug mt-0.5">{link.desc}</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Right: Controls & Status */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Role Switcher Pill */}
            <div className="relative" ref={roleMenuRef}>
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold transition-all duration-200 ${getRoleBadgeColor(userRole)} hover:brightness-125`}
              >
                <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>{userRole}</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${showRoleMenu ? "rotate-180" : ""}`} />
              </button>

              {/* Role Dropdown */}
              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 text-xs backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 text-[10px] uppercase font-black text-slate-400 tracking-wider flex items-center justify-between border-b border-slate-800 mb-1">
                    <span>Switch Role (Demo)</span>
                    <Sparkles className="w-3 h-3 text-amber-400" />
                  </div>
                  {[
                    { role: "ADMIN" as UserRole, username: "admin", name: "Administrator", desc: "Full system & audit logs" },
                    { role: "MANAGER" as UserRole, username: "manager", name: "Store Manager", desc: "Inventory, POs & Reports" },
                    { role: "CASHIER" as UserRole, username: "cashier", name: "Checkout Cashier", desc: "POS, Drawer & Returns" },
                  ].map((r) => (
                    <button
                      key={r.role}
                      onClick={() => switchRole(r.role, r.username, r.name)}
                      className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between transition-colors ${
                        userRole === r.role ? "bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20" : "text-slate-300 hover:bg-slate-800/80"
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-white">{r.name}</div>
                        <div className="text-[10px] text-slate-400">{r.desc}</div>
                      </div>
                      {userRole === r.role && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Profile Badge (Desktop) */}
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800">
                <div className="w-6 h-6 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div className="text-left">
                  <div className="text-[11px] font-bold text-slate-200 leading-tight truncate max-w-[100px]">
                    {currentUser?.name || "Cashier"}
                  </div>
                  <div className="text-[9px] text-slate-400">@{currentUser?.username || "user"}</div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 hover:border-rose-800/50 transition-colors duration-200"
                aria-label="Logout from account"
                title="Logout"
              >
                <LogOut className="size-3.5" />
              </button>
            </div>

            {/* Mobile / Tablet Menu Button (Cleanly aligned with lg:hidden) */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-4 h-4 text-emerald-400" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col animate-in fade-in duration-200">
          
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Store className="w-4 h-4" />
              </div>
              <div>
                <span className="font-black text-white tracking-tight text-sm block">SUPERMARKET POS</span>
                <span className="text-[10px] text-slate-400 block">Retail Operations Suite</span>
              </div>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            
            {/* Direct Quick Links */}
            <div>
              <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-2.5">Terminal & Checkout</p>
              <div className="grid grid-cols-2 gap-2">
                {directLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  if (!link.roles.includes(userRole)) return null;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold ${
                        isActive
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                          : "bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Inventory & Supply Chain */}
            <div>
              <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-2.5">Inventory & Supply Chain</p>
              <div className="grid grid-cols-2 gap-2">
                {inventoryLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  if (!link.roles.includes(userRole)) return null;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold ${
                        isActive
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                          : "bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Finance & Reports */}
            <div>
              <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-2.5">Finance, Reports & Audits</p>
              <div className="grid grid-cols-2 gap-2">
                {financeLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  if (!link.roles.includes(userRole)) return null;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold ${
                        isActive
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                          : "bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Mobile Footer / Current Profile */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">{currentUser?.name || "Cashier"}</div>
                  <div className="text-[10px] text-slate-400">Role: {userRole}</div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}