"use client";

import { useState, useEffect, useCallback } from "react";
import { ICartItem, IProduct } from "@/types";

export interface IHeldCart {
  id: string;
  name: string;
  items: ICartItem[];
  customerName?: string;
  customerPhone?: string;
  heldAt: string;
}

const LOCAL_STORAGE_CART_KEY = "supermarket_pos_active_cart";
const LOCAL_STORAGE_HELD_KEY = "supermarket_pos_held_carts";

export function usePosCart() {
  // Lazy Initializer: Load initial state directly from localStorage without useEffect setState warning
  const [items, setItems] = useState<ICartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customerName, setCustomerName] = useState<string>("Walk-in Customer");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [cartDiscountPercent, setCartDiscountPercent] = useState<number>(0);

  const [heldCarts, setHeldCarts] = useState<IHeldCart[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const savedHeld = localStorage.getItem(LOCAL_STORAGE_HELD_KEY);
      return savedHeld ? JSON.parse(savedHeld) : [];
    } catch {
      return [];
    }
  });

  // Save changes to localStorage on state change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_HELD_KEY, JSON.stringify(heldCarts));
    } catch {
      // ignore
    }
  }, [heldCarts]);

  // Line Item Calculation
  const calculateLineItem = (
    product: IProduct,
    quantity: number,
    customPrice?: number,
    discountPercentage = 0
  ): ICartItem => {
    const basePrice = customPrice !== undefined ? customPrice : product.sellingPrice;
    const grossPrice = basePrice * quantity;
    const discountAmount = grossPrice * (discountPercentage / 100);
    const netSubtotal = grossPrice - discountAmount;
    const taxRate = product.taxRate || 0;
    const taxAmount = netSubtotal * (taxRate / 100);
    const lineTotal = netSubtotal + taxAmount;

    return {
      product,
      quantity,
      customPrice,
      discountPercentage,
      lineSubtotal: Number(netSubtotal.toFixed(2)),
      lineTax: Number(taxAmount.toFixed(2)),
      lineTotal: Number(lineTotal.toFixed(2)),
    };
  };

  // 1. Declare removeItem FIRST to avoid access before declaration
  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product._id !== productId));
  }, []);

  // 2. Declare addItem
  const addItem = useCallback((product: IProduct, quantity = 1) => {
    setItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.product._id === product._id);
      if (existingIdx !== -1) {
        const item = prev[existingIdx];
        const newQty = item.quantity + quantity;
        const updated = calculateLineItem(
          item.product,
          newQty,
          item.customPrice,
          item.discountPercentage
        );
        const next = [...prev];
        next[existingIdx] = updated;
        return next;
      } else {
        const newItem = calculateLineItem(product, quantity, undefined, 0);
        return [newItem, ...prev];
      }
    });
  }, []);

  // 3. Declare updateQuantity AFTER removeItem
  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.product._id === productId);
      if (idx === -1) return prev;
      const item = prev[idx];
      const updated = calculateLineItem(
        item.product,
        quantity,
        item.customPrice,
        item.discountPercentage
      );
      const next = [...prev];
      next[idx] = updated;
      return next;
    });
  }, [removeItem]);

  // 4. Declare updateItemDiscount
  const updateItemDiscount = useCallback((productId: string, discountPercentage: number) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.product._id === productId);
      if (idx === -1) return prev;
      const item = prev[idx];
      const safeDiscount = Math.max(0, Math.min(100, discountPercentage));
      const updated = calculateLineItem(
        item.product,
        item.quantity,
        item.customPrice,
        safeDiscount
      );
      const next = [...prev];
      next[idx] = updated;
      return next;
    });
  }, []);

  // 5. Declare clearCart
  const clearCart = useCallback(() => {
    setItems([]);
    setCustomerName("Walk-in Customer");
    setCustomerPhone("");
    setCartDiscountPercent(0);
    try {
      localStorage.removeItem(LOCAL_STORAGE_CART_KEY);
    } catch {
      // ignore
    }
  }, []);

  // 6. Hold current cart
  const holdCurrentCart = useCallback(() => {
    if (items.length === 0) return;
    const newHold: IHeldCart = {
      id: `hold_${Date.now()}`,
      name: `Queue #${heldCarts.length + 1} (${items.length} items)`,
      items: [...items],
      customerName,
      customerPhone,
      heldAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setHeldCarts((prev) => [newHold, ...prev]);
    clearCart();
  }, [items, customerName, customerPhone, heldCarts.length, clearCart]);

  // 7. Restore held cart
  const restoreHeldCart = useCallback((holdId: string) => {
    const target = heldCarts.find((h) => h.id === holdId);
    if (!target) return;
    setItems(target.items);
    setCustomerName(target.customerName || "Walk-in Customer");
    setCustomerPhone(target.customerPhone || "");
    setHeldCarts((prev) => prev.filter((h) => h.id !== holdId));
  }, [heldCarts]);

  // Total Calculations
  const rawSubtotal = items.reduce((sum, i) => sum + i.lineSubtotal, 0);
  const cartLevelDiscount = rawSubtotal * (cartDiscountPercent / 100);
  const subtotal = Math.max(0, rawSubtotal - cartLevelDiscount);
  const taxTotal = items.reduce((sum, i) => sum + i.lineTax, 0);
  const totalAmount = Number((subtotal + taxTotal).toFixed(2));
  const totalItemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return {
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
    subtotal: Number(subtotal.toFixed(2)),
    taxTotal: Number(taxTotal.toFixed(2)),
    discountTotal: Number(cartLevelDiscount.toFixed(2)),
    totalAmount,
    totalItemCount,
  };
}