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
  ChevronDown,
  Menu,
  X,
  User,
  Sparkles,
  Database,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { ISessionUser, UserRole } from "@/types";
import { ThemeToggle } from "@/components/common/ThemeToggle";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Terminal & Sales",
    items: [
      { href: "/pos", label: "POS Terminal", icon: Store, roles: ["ADMIN", "CASHIER", "MANAGER"] },
      { href: "/orders", label: "Sales & Invoices", icon: FileText, roles: ["ADMIN", "CASHIER", "MANAGER"] },
      { href: "/cash-drawer", label: "Cash Drawer", icon: Banknote, roles: ["ADMIN", "CASHIER", "MANAGER"] },
      { href: "/returns", label: "Returns & Refunds", icon: Undo2, roles: ["ADMIN", "CASHIER", "MANAGER"] },
    ],
  },
  {
    title: "Inventory & Supply",
    items: [
      { href: "/products", label: "Products Catalog", icon: ShoppingBag, roles: ["ADMIN", "MANAGER"] },
      { href: "/categories", label: "Categories & Tax", icon: Layers, roles: ["ADMIN", "MANAGER"] },
      { href: "/inventory", label: "Stock & Movements", icon: Activity, roles: ["ADMIN", "MANAGER"] },
      { href: "/suppliers", label: "Suppliers", icon: Truck, roles: ["ADMIN", "MANAGER"] },
      { href: "/purchase-orders", label: "Purchase Orders", icon: ClipboardList, roles: ["ADMIN", "MANAGER"] },
    ],
  },
  {
    title: "Reports & Admin",
    items: [
      { href: "/dashboard", label: "Store Analytics", icon: LayoutDashboard, roles: ["ADMIN", "MANAGER"] },
      { href: "/reports", label: "Financial Reports", icon: BarChart3, roles: ["ADMIN", "MANAGER"] },
      { href: "/expenses", label: "Operating Expenses", icon: TrendingDown, roles: ["ADMIN", "MANAGER"] },
      { href: "/audit-logs", label: "Audit Logs", icon: ShieldCheck, roles: ["ADMIN"] },
    ],
  },
];

const DEMO_ROLES: { role: UserRole; username: string; name: string; desc: string }[] = [
  { role: "ADMIN", username: "admin", name: "Administrator", desc: "Full system & audit logs" },
  { role: "MANAGER", username: "manager", name: "Store Manager", desc: "Inventory, POs & Reports" },
  { role: "CASHIER", username: "cashier", name: "Checkout Cashier", desc: "POS, Drawer & Returns" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState<ISessionUser | null>(null);
  const [dbStatus, setDbStatus] = useState<{ mode: "mongodb" | "memory"; connected: boolean }>({
    mode: "memory",
    connected: false,
  });

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const roleMenuRef = useRef<HTMLDivElement>(null);

  // Close role menu on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (roleMenuRef.current && !roleMenuRef.current.contains(event.target as Node)) {
        setShowRoleMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Refresh user session & DB status on mount and route changes (e.g. after login)
  useEffect(() => {
    if (pathname === "/login") return;

    let cancelled = false;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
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
        if (!cancelled && status) setDbStatus(status);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Hide sidebar on login page
  if (pathname === "/login") {
    return null;
  }

  const userRole: UserRole = currentUser?.role || "CASHIER";

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCurrentUser(null);
    setMobileOpen(false);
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

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case "ADMIN":
        return "bg-rose-500/15 text-rose-500 border-rose-500/30";
      case "MANAGER":
        return "bg-amber-500/15 text-amber-500 border-amber-500/30";
      default:
        return "bg-emerald-500/15 text-emerald-500 border-emerald-500/30";
    }
  };

  const isLinkActive = (href: string) =>
    pathname === href || pathname?.startsWith(`${href}/`);

  const renderNavContent = (isCompact: boolean, onNavigate?: () => void) => (
    <div className="flex-1 overflow-y-auto scrollbar-none px-3 py-4 space-y-5">
      {NAV_GROUPS.map((group) => {
        const visibleItems = group.items.filter((item) => item.roles.includes(userRole));
        if (visibleItems.length === 0) return null;

        return (
          <div key={group.title}>
            {!isCompact ? (
              <div className="px-2.5 mb-2 text-[10px] font-black uppercase tracking-wider text-slate-400">
                {group.title}
              </div>
            ) : (
              <div className="my-2 border-t border-slate-800" />
            )}

            <div className="space-y-1">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = isLinkActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    title={isCompact ? item.label : undefined}
                    className={`flex items-center gap-3 rounded-xl text-xs font-semibold transition-colors duration-150 ${
                      isCompact ? "justify-center p-2.5" : "px-3 py-2.5"
                    } ${
                      active
                        ? "bg-emerald-500 text-slate-950 font-bold shadow-sm"
                        : "text-slate-400 hover:text-emerald-400 hover:bg-slate-800"
                    }`}
                  >
                    <Icon
                      className={`size-4 shrink-0 ${
                        active ? "text-slate-950" : "text-slate-400"
                      }`}
                    />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile / Tablet Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 h-14 w-full bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation sidebar"
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Menu className="size-4" />
          </button>

          <Link href="/pos" className="flex items-center gap-2 min-w-0">
            <div className="size-8 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 shrink-0">
              <Store className="size-4" />
            </div>
            <span className="font-black text-sm text-white truncate">
              SUPERMARKET <span className="text-emerald-500">POS</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold uppercase ${getRoleBadgeColor(
              userRole
            )}`}
          >
            {userRole}
          </span>
          <ThemeToggle />
        </div>
      </header>

      {/* Desktop Left Sidebar */}
      <aside
        className={`hidden lg:flex flex-col sticky top-0 h-dvh bg-slate-900 border-r border-slate-800 transition-[width] duration-200 select-none z-30 ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-16 shrink-0 border-b border-slate-800 flex items-center px-3 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!collapsed && (
            <Link href="/pos" className="flex items-center gap-2.5 min-w-0">
              <div className="size-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 shrink-0 shadow-sm">
                <Store className="size-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-black text-white truncate">
                    SUPERMARKET <span className="text-emerald-500">POS</span>
                  </span>
                </div>
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  Retail Suite v3.0
                </span>
              </div>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        {renderNavContent(collapsed)}

        {/* Sidebar Footer: Role Switcher, User Profile, Theme & Logout */}
        <div className="shrink-0 border-t border-slate-800 p-3 space-y-2.5 bg-slate-900">
          {/* Role Switcher */}
          <div className="relative" ref={roleMenuRef}>
            <button
              type="button"
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              aria-label="Switch user role"
              className={`w-full flex items-center rounded-xl border text-xs font-bold transition-colors ${
                collapsed ? "justify-center p-2" : "justify-between px-3 py-2"
              } ${getRoleBadgeColor(userRole)}`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="size-4 shrink-0" />
                {!collapsed && <span className="truncate">Role: {userRole}</span>}
              </span>
              {!collapsed && (
                <ChevronDown
                  className={`size-3.5 shrink-0 transition-transform duration-150 ${
                    showRoleMenu ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {showRoleMenu && (
              <div
                className={`absolute bottom-full mb-2 z-50 w-60 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-2 text-xs ${
                  collapsed ? "left-0" : "left-0 right-0 w-full"
                }`}
              >
                <div className="px-2.5 py-1.5 text-[10px] uppercase font-black text-slate-400 flex items-center justify-between border-b border-slate-800 mb-1">
                  <span>Switch Role (Demo)</span>
                  <Sparkles className="size-3 text-amber-400" />
                </div>
                {DEMO_ROLES.map((r) => (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => switchRole(r.role, r.username, r.name)}
                    className={`w-full text-left p-2 rounded-xl flex items-center justify-between transition-colors ${
                      userRole === r.role
                        ? "bg-emerald-500/15 text-emerald-500 font-bold"
                        : "text-slate-400 hover:text-emerald-400 hover:bg-slate-800"
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-white">{r.name}</div>
                      <div className="text-[10px] text-slate-400">{r.desc}</div>
                    </div>
                    {userRole === r.role && (
                      <div className="size-2 rounded-full bg-emerald-500 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Profile & Controls */}
          {!collapsed ? (
            <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-2 min-w-0">
                <div className="size-7 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300 shrink-0">
                  <User className="size-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-white truncate">
                    {currentUser?.name || "Cashier"}
                  </div>
                  <div className="text-[9px] text-slate-400 flex items-center gap-1 truncate">
                    <Database className="size-2.5 shrink-0" />
                    <span>{dbStatus.connected ? "MongoDB" : "Memory"}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <ThemeToggle className="!p-1.5" />
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Logout from account"
                  title="Logout"
                  className="p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 hover:border-rose-800/50 transition-colors"
                >
                  <LogOut className="size-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout from account"
                title="Logout"
                className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-dvh bg-slate-900 border-r border-slate-800 flex flex-col shadow-2xl z-10">
            <div className="h-14 shrink-0 px-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="size-8 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950">
                  <Store className="size-4" />
                </div>
                <div>
                  <span className="font-black text-white text-sm block">SUPERMARKET POS</span>
                  <span className="text-[10px] text-slate-400 block">Retail Operations Suite</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation sidebar"
                className="p-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            {renderNavContent(false, () => setMobileOpen(false))}

            <div className="shrink-0 border-t border-slate-800 p-3 space-y-2.5">
              {/* Role Switcher Pills */}
              <div className="grid grid-cols-3 gap-1.5">
                {DEMO_ROLES.map((r) => (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => switchRole(r.role, r.username, r.name)}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-colors ${
                      userRole === r.role
                        ? "bg-emerald-500 text-slate-950 border-emerald-500"
                        : "bg-slate-950 text-slate-300 border-slate-800"
                    }`}
                  >
                    {r.role}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="size-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300 shrink-0">
                    <User className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {currentUser?.name || "Cashier"}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Role: {userRole} · {dbStatus.connected ? "MongoDB" : "Memory"}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-500 text-xs font-bold shrink-0"
                >
                  <LogOut className="size-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
