"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "./api";
import type { Produk } from "./types";

export function usePublicProducts() {
  const [products, setProducts] = useState<Produk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<Produk[]>("/api/v1/produk")
      .then((data) => { if (active) setProducts(data); })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Katalog belum bisa dimuat.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { products, loading, error };
}
