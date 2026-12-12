"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  Percent,
  X,
  Check,
  AlertCircle,
  User,
  Phone,
} from "lucide-react";
import { usePosCart } from "@/hooks/usePosCart";
import { useBarcodeScanner } from "@/hooks/useBarcodeScanner";
import { ICategory, IProduct, IOrder, PaymentMethod } from "@/types";
import { ThermalReceipt } from "@/components/receipt/ThermalReceipt";
import { playSuccessBeep, playErrorBeep } from "@/lib/sound";

export default function PosTerminalPage() {
  const {
    items,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    cartDiscountPercent,
    setCartDiscountPercent,
    heldCarts,
    addItem,
    updateQuantity,
    updateItemDiscount,
    removeItem,
    clearCart,
    holdCurrentCart,
    restoreHeldCart,
    subtotal,
    taxTotal,
    discountTotal,
    totalAmount,
    totalItemCount,
  } = usePosCart();

  // Catalog state
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals & workflows
  const [showPayModal, setShowPayModal] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [cashReceived, setCashReceived] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [completedOrder, setCompletedOrder] = useState<IOrder | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Show temporary toast
  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Re-usable Manual Load/Refresh Data
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [catsRes, prodsRes] = await Promise.all([
        fetch("/api/categories"),
        fetch("/api/products"),
      ]);
      const catsData = await catsRes.json();
      const prodsData = await prodsRes.json();

      if (catsData.categories) setCategories(catsData.categories);
      if (prodsData.products) setProducts(prodsData.products);
    } catch (err) {
      console.error("Failed to load POS catalog:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial mount Effect (No synchronous setState warning)
  useEffect(() => {
    let ignore = false;

    const fetchCatalog = async () => {
      try {
        const [catsRes, prodsRes] = await Promise.all([
          fetch("/api/categories"),
          fetch("/api/products"),
        ]);
        const catsData = await catsRes.json();
        const prodsData = await prodsRes.json();

        if (!ignore) {
          if (catsData.categories) setCategories(catsData.categories);
          if (prodsData.products) setProducts(prodsData.products);
        }
      } catch (err) {
        console.error("Failed to load POS catalog:", err);
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    fetchCatalog();

    return () => {
      ignore = true;
    };
  }, []);

  // Barcode Lookup logic
  const handleBarcodeScanned = async (barcode: string) => {
    try {
      const res = await fetch(`/api/products/barcode/${encodeURIComponent(barcode)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.product) {
          addItem(data.product, 1);
          playSuccessBeep();
          showToast(`Scanned: ${data.product.name}`);
          setSearchQuery("");
          return;
        }
      }
      // If not in API, check local products array
      const local = products.find((p) => p.barcode === barcode);
      if (local) {
        addItem(local, 1);
        playSuccessBeep();
        showToast(`Scanned: ${local.name}`);
        setSearchQuery("");
      } else {
        playErrorBeep();
        showToast(`Item with barcode ${barcode} not found!`, "error");
      }
    } catch {
      playErrorBeep();
      showToast(`Error scanning ${barcode}`, "error");
    }
  };

  // Hardware Scanner Hook (Listens to rapid keystrokes ending in Enter)
  useBarcodeScanner({
    onScan: handleBarcodeScanned,
    enabled: !showPayModal && !completedOrder,
  });

  // Keyboard Shortcuts: F1 (Search), F2 (Pay), F4 (Hold)
  useEffect(() => {
    const handleKeyShortcuts = (e: KeyboardEvent) => {
      if (e.key === "F1") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "F2") {
        e.preventDefault();
        if (items.length > 0) {
          setCashReceived(totalAmount.toString());
          setShowPayModal(true);
        }
      } else if (e.key === "F4") {
        e.preventDefault();
        if (items.length > 0) {
          holdCurrentCart();
          showToast("Order placed on hold");
        }
      }
    };

    window.addEventListener("keydown", handleKeyShortcuts);
    return () => window.removeEventListener("keydown", handleKeyShortcuts);
  }, [items.length, totalAmount, holdCurrentCart]);

  // Filtered products list
  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCategory === "ALL" || p.categoryId === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.barcode.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  // Calculate change due
  const numCash = parseFloat(cashReceived) || 0;
  const changeDue = Math.max(0, numCash - totalAmount);

  // Submit Checkout Transaction
  const handleFinalizeSale = async () => {
    if (items.length === 0) return;
    if (paymentMethod === "CASH" && numCash < totalAmount) {
      showToast("Cash received is less than total amount!", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload = {
        items: items.map((i) => ({
          productId: i.product._id,
          barcode: i.product.barcode,
          name: i.product.name,
          unitPrice: i.customPrice !== undefined ? i.customPrice : i.product.sellingPrice,
          quantity: i.quantity,
          taxRate: i.product.taxRate || 0,
          discountPercentage: i.discountPercentage || 0,
          subtotal: i.lineSubtotal,
          taxAmount: i.lineTax,
          total: i.lineTotal,
        })),
        subtotal,
        taxTotal,
        discountTotal,
        totalAmount,
        paymentMethod,
        cashReceived: paymentMethod === "CASH" ? numCash : totalAmount,
        changeGiven: paymentMethod === "CASH" ? changeDue : 0,
        customerName,
        customerPhone,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) {
        throw new Error("Failed to process transaction");
      }

      const data = await res.json();
      setCompletedOrder(data.order);
      setShowPayModal(false);
      clearCart();
      playSuccessBeep();
      loadData(); // refresh stock numbers
    } catch (err: unknown) {
      console.error(err);
      playErrorBeep();
      showToast(err instanceof Error ? err.message : "Payment failed", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem)] bg-slate-950 text-slate-100 overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold border backdrop-blur-md transition-all ${
            toastMessage.type === "error"
              ? "bg-rose-950/90 text-rose-200 border-rose-800"
              : "bg-emerald-950/90 text-emerald-200 border-emerald-800"
          }`}
        >
          {toastMessage.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          ) : (
            <Check className="w-4 h-4 text-emerald-400" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Main Terminal Grid: Catalog (Left) + Cart (Right) */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Section: Search, Scanner, Categories, Products */}
        <div className="flex-1 flex flex-col border-r border-slate-800/80 bg-slate-900/40 p-4 overflow-hidden">
          {/* Top Barcode / Search Input */}
          <div className="flex items-center gap-3 mb-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    handleBarcodeScanned(searchQuery.trim());
                  }
                }}
                placeholder="Scan barcode or search product / SKU... [Press F1]"
                className="w-full pl-10 pr-24 py-2.5 bg-slate-800/90 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-[10px] text-slate-400 bg-slate-700/60 px-2 py-0.5 rounded-md font-mono">
                <Barcode className="w-3.5 h-3.5 text-emerald-400" />
                <span>SCANNER READY</span>
              </div>
            </div>

            {searchQuery && (
              <button
                onClick={() => handleBarcodeScanned(searchQuery.trim())}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3 scrollbar-none text-xs">
            <button
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3.5 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
                selectedCategory === "ALL"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-emerald-300"
              }`}
            >
              All Items ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setSelectedCategory(cat._id)}
                className={`px-3.5 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat._id
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-emerald-300"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Product Cards Grid */}
          <div className="flex-1 overflow-y-auto pr-1">
            {isLoading ? (
              <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
                Loading supermarket inventory...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <ShoppingBag className="w-12 h-12 text-slate-600 mb-2 stroke-1" />
                <p className="text-sm font-semibold">No products found</p>
                <p className="text-xs text-slate-500">Try a different category or search term</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2.5">
                {filteredProducts.map((product) => {
                  const isLow = product.stockQuantity <= product.minStockAlert;
                  const isOut = product.stockQuantity <= 0;

                  return (
                    <button
                      key={product._id}
                      onClick={() => {
                        addItem(product, 1);
                        playSuccessBeep();
                        showToast(`Added: ${product.name}`);
                      }}
                      disabled={isOut}
                      className={`text-left p-3 border transition-all flex flex-col justify-between group relative overflow-hidden ${
                        isOut
                          ? "opacity-50 bg-slate-900 border-slate-800 cursor-not-allowed"
                          : "bg-slate-850/80 hover:bg-slate-750/90 border-slate-700 hover:border-emerald-400 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/15 active:scale-[0.97] rounded-xl transition-all duration-200"
                      }`}
                    >
                      {isLow && !isOut && (
                        <span className="absolute top-2 right-2 z-10 text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono font-bold border border-amber-500/30">
                          Low: {product.stockQuantity}
                        </span>
                      )}
                      {isOut && (
                        <span className="absolute top-2 right-2 z-10 text-[9px] bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-mono font-bold border border-rose-500/30">
                          Out of stock
                        </span>
                      )}

                      <div className="flex-1">
                        <div className="text-[10px] font-mono text-emerald-400/90 tracking-wider mb-1">
                          {product.barcode}
                        </div>
                        <h3 className="font-semibold text-xs text-slate-100 line-clamp-2 mt-0.5 group-hover:text-emerald-300 transition-colors">
                          {product.name}
                        </h3>
                      </div>

                      <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-slate-800/60">
                        <span className="text-sm font-black text-white">
                          Rs. {product.sellingPrice.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          /{product.unit}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Section: Cart & Checkout Panel */}
        <div className="w-full lg:w-[420px] xl:w-[460px] flex flex-col bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800">
          {/* Cart Header */}
          <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                {totalItemCount}
              </div>
              <div>
                <h2 className="font-bold text-xs uppercase tracking-wider text-slate-200">
                  Current Cart
                </h2>
                <span className="text-[10px] text-slate-400">
                  {items.length} unique line items
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {heldCarts.length > 0 && (
                <div className="relative group">
                  <button className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-semibold flex items-center gap-1">
                    <PauseCircle className="w-3.5 h-3.5" />
                    <span>Held ({heldCarts.length})</span>
                  </button>
                  <div className="absolute right-0 mt-1 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-2 hidden group-hover:block z-50">
                    <div className="text-[10px] uppercase font-bold text-slate-400 pb-1 mb-1 border-b border-slate-700">
                      Suspended Carts
                    </div>
                    {heldCarts.map((h) => (
                      <button
                        key={h.id}
                        onClick={() => restoreHeldCart(h.id)}
                        className="w-full text-left p-1.5 rounded-lg hover:bg-slate-700 text-xs flex justify-between items-center text-slate-200"
                      >
                        <div>
                          <div className="font-semibold text-amber-300">{h.name}</div>
                          <div className="text-[10px] text-slate-400">{h.heldAt}</div>
                        </div>
                        <PlayCircle className="w-4 h-4 text-emerald-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  if (items.length > 0) {
                    holdCurrentCart();
                    showToast("Order suspended to queue");
                  }
                }}
                disabled={items.length === 0}
                title="Hold Order (F4)"
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 disabled:opacity-40 text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <PauseCircle className="w-3.5 h-3.5" /> Hold
              </button>

              <button
                onClick={() => {
                  if (items.length > 0 && confirm("Clear entire cart?")) {
                    clearCart();
                  }
                }}
                disabled={items.length === 0}
                title="Clear Cart"
                aria-label="Clear Cart"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/70 hover:text-rose-400 text-slate-400 disabled:opacity-40 transition-colors"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Customer Input */}
          <div className="px-3.5 py-2 bg-slate-850/60 border-b border-slate-800 flex items-center gap-2 text-xs">
            <div className="flex-1 flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded-md border border-slate-700">
              <User className="w-3 h-3 text-slate-400" />
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer Name"
                className="w-full bg-transparent text-[11px] text-white focus:outline-none"
              />
            </div>
            <div className="w-36 flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded-md border border-slate-700">
              <Phone className="w-3 h-3 text-slate-400" />
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Phone (Optional)"
                className="w-full bg-transparent text-[11px] text-white focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 py-12">
                <Barcode className="w-12 h-12 text-slate-700 mb-2 stroke-1" />
                <p className="text-xs font-semibold">Cart is currently empty</p>
                <p className="text-[11px] text-slate-600 mt-1 text-center max-w-[220px]">
                  Scan a barcode or tap products from the left to start billing
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.product._id}
                  className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80 hover:border-slate-600 transition-all text-xs"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <div className="font-semibold text-slate-100 text-xs leading-snug">
                        {item.product.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {item.product.barcode} · Rs. {item.product.sellingPrice.toFixed(2)}/
                        {item.product.unit}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-emerald-400 text-sm">
                        Rs. {item.lineTotal.toFixed(2)}
                      </div>
                      {item.lineTax > 0 && (
                        <div className="text-[9px] text-slate-400 font-mono">
                          incl. Rs. {item.lineTax.toFixed(2)} tax
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quantity & Discount Controls */}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-700/60">
                    <div className="flex items-center gap-1 bg-slate-900 rounded-lg p-0.5 border border-slate-700">
                      <button
                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                        className="w-6 h-6 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-600 hover:text-white text-slate-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(item.product._id, parseInt(e.target.value) || 1)
                        }
                        className="w-10 text-center bg-transparent text-xs font-bold text-white focus:outline-none"
                      />
                      <button
                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-600 hover:text-white text-slate-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400">Disc %:</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={item.discountPercentage || 0}
                        onChange={(e) =>
                          updateItemDiscount(item.product._id, parseFloat(e.target.value) || 0)
                        }
                        className="w-12 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-right text-xs font-mono text-emerald-400 focus:outline-none"
                      />
                      <button
                        onClick={() => removeItem(item.product._id)}
                        className="p-1 rounded hover:bg-rose-950/80 hover:text-rose-400 text-slate-500 transition-colors ml-1"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Financial Breakdown */}
          <div className="p-4 bg-slate-900/90 border-t border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span className="font-mono text-slate-200">Rs. {subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between items-center text-slate-400">
              <span className="flex items-center gap-1">
                <Percent className="w-3 h-3 text-emerald-400" />
                <span>Overall Discount %</span>
              </span>
              <input
                type="number"
                min="0"
                max="100"
                value={cartDiscountPercent}
                onChange={(e) => setCartDiscountPercent(parseFloat(e.target.value) || 0)}
                className="w-14 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-right text-xs font-mono text-emerald-400 focus:outline-none"
              />
            </div>

            {discountTotal > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount Savings</span>
                <span className="font-mono">-Rs. {discountTotal.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between text-slate-400">
              <span>Tax / GST</span>
              <span className="font-mono text-slate-200">Rs. {taxTotal.toFixed(2)}</span>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-between items-baseline">
              <div>
                <span className="text-xs uppercase font-bold text-slate-300">Total Payable</span>
                <span className="block text-[10px] text-slate-500">Includes all taxes</span>
              </div>
              <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                Rs. {totalAmount.toFixed(2)}
              </span>
            </div>

            <button
              onClick={() => {
                if (items.length > 0) {
                  setCashReceived(totalAmount.toString());
                  setShowPayModal(true);
                }
              }}
              disabled={items.length === 0}
              className="w-full mt-2 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <CreditCard className="w-5 h-5 text-slate-950" />
              <span>PAY Rs. {totalAmount.toFixed(2)} [F2]</span>
            </button>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="font-black text-sm text-white">COMPLETE PAYMENT</h3>
                <span className="text-xs text-slate-400">{customerName}</span>
              </div>
              <button
                onClick={() => setShowPayModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  Amount Due
                </span>
                <div className="text-3xl font-black text-emerald-400 font-mono mt-0.5">
                  Rs. {totalAmount.toFixed(2)}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1.5 uppercase">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPaymentMethod("CASH")}
                    className={`py-2.5 px-3 rounded-xl border flex flex-col items-center gap-1 font-semibold transition-all ${
                      paymentMethod === "CASH"
                        ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-sm"
                        : "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-emerald-300"
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span>Cash</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod("CARD")}
                    className={`py-2.5 px-3 rounded-xl border flex flex-col items-center gap-1 font-semibold transition-all ${
                      paymentMethod === "CARD"
                        ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-sm"
                        : "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-emerald-300"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Card / POS</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod("SPLIT")}
                    className={`py-2.5 px-3 rounded-xl border flex flex-col items-center gap-1 font-semibold transition-all ${
                      paymentMethod === "SPLIT"
                        ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-sm"
                        : "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-emerald-300"
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Split / UPI</span>
                  </button>
                </div>
              </div>

              {paymentMethod === "CASH" && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Cash Received (PKR)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      autoFocus
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-base font-black text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[100, 500, 1000, 5000].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setCashReceived(amt.toString())}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-600 hover:text-white rounded-lg text-[11px] font-mono font-bold text-slate-200 border border-slate-700"
                      >
                        Rs. {amt}
                      </button>
                    ))}
                    <button
                      onClick={() => setCashReceived(totalAmount.toString())}
                      className="px-2.5 py-1 bg-emerald-950/60 hover:bg-emerald-900/60 rounded-lg text-[11px] font-mono font-bold text-emerald-300 border border-emerald-800"
                    >
                      Exact (Rs. {totalAmount.toFixed(2)})
                    </button>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">
                        Change To Return
                      </span>
                      <div className="text-xl font-black font-mono text-white">
                        Rs. {changeDue.toFixed(2)}
                      </div>
                    </div>
                    {numCash < totalAmount && (
                      <span className="text-rose-400 text-[10px] font-semibold">
                        Short by Rs. {(totalAmount - numCash).toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={handleFinalizeSale}
                disabled={isSubmitting || (paymentMethod === "CASH" && numCash < totalAmount)}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-black rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 mt-2"
              >
                {isSubmitting ? "Processing..." : `Complete Sale & Print Receipt`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thermal Receipt Modal */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-hidden animate-in fade-in print:static print:bg-transparent print:p-0 print:overflow-visible">
          <div className="relative max-w-md w-full max-h-[calc(100dvh-2rem)] flex flex-col print:max-h-none">
            <ThermalReceipt
              order={completedOrder}
              onClose={() => setCompletedOrder(null)}
              autoPrint={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}