"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Produk } from "./types";
import { clampProductQuantity } from "./data";

export interface CartItem {
  id: string;
  nama: string;
  kategori: "bibit" | "pakan" | "vitamin" | "obat";
  harga: number;
  qty: number;
  satuan: string;
  gambar?: string;
  keterangan: string;
}

function cartCategory(category: Produk["kategori"]): CartItem["kategori"] {
  return category === "Obat Ikan" ? "obat" : category.toLowerCase() as CartItem["kategori"];
}

interface CartContextValue {
  items: CartItem[];
  addToCart: (product: Produk, qty?: number) => void;
  updateQty: (id: string, qty: number) => void;
  updatePrice: (product: Produk) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  itemCount: number;
  total: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_KEY = "fluvia-cart-v1";

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return typeof item.id === "string" && typeof item.nama === "string"
    && typeof item.satuan === "string" && typeof item.keterangan === "string"
    && ["bibit", "pakan", "vitamin", "obat"].includes(item.kategori ?? "")
    && Number.isSafeInteger(item.qty) && (item.qty ?? 0) > 0
    && Number.isSafeInteger(item.harga) && (item.harga ?? -1) >= 0
    && (item.gambar === undefined || typeof item.gambar === "string");
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
        if (Array.isArray(saved)) setItems(saved.filter(isCartItem).slice(0, 100));
      } catch {
        // Private browsing or damaged storage must not prevent checkout.
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(hydrationTimer);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        // Uploaded pictures can exceed browser storage quotas; keep them only in memory.
        localStorage.setItem(CART_KEY, JSON.stringify(items.map((item) => ({
          ...item, gambar: item.gambar?.startsWith("data:") ? undefined : item.gambar,
        }))));
      } catch { /* The current session still keeps its cart. */ }
    }
  }, [items, hydrated]);

  const addToCart = (product: Produk, qty = product.minimum) => {
    if (product.stok < product.minimum) return;
    setItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) => item.id === product.id
          ? { ...item, nama: product.nama, kategori: cartCategory(product.kategori), harga: product.harga, satuan: product.satuanStok, gambar: product.img, keterangan: product.spesifikasi, qty: clampProductQuantity(product, item.qty + qty) }
          : item);
      }
      return [...current, {
        id: product.id,
        nama: product.nama,
        kategori: cartCategory(product.kategori),
        harga: product.harga,
        qty: clampProductQuantity(product, qty),
        satuan: product.satuanStok,
        gambar: product.img,
        keterangan: product.spesifikasi,
      }];
    });
  };

  const updateQty = (id: string, qty: number) => {
    setItems((current) => current.map((item) => item.id === id ? { ...item, qty: Math.max(0, qty) } : item).filter((item) => item.qty > 0));
  };

  const value = useMemo<CartContextValue>(() => ({
    items,
    addToCart,
    updateQty,
    updatePrice: (product) => setItems((current) => current.map((item) => item.id === product.id ? {
      ...item,
      nama: product.nama,
      kategori: cartCategory(product.kategori),
      harga: product.harga,
      satuan: product.satuanStok,
      gambar: product.img,
      keterangan: product.spesifikasi,
    } : item)),
    removeItem: (id) => setItems((current) => current.filter((item) => item.id !== id)),
    clearCart: () => setItems([]),
    itemCount: items.length,
    total: items.reduce((sum, item) => sum + item.harga * item.qty, 0),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart harus digunakan di dalam CartProvider");
  return context;
}
