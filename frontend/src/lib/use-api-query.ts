"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "./api";

/** Associate each result with its request so filters never display stale data. */
export function useApiQuery<T>(path: string | null, revision = 0) {
  const key = JSON.stringify([path, revision]);
  const [result, setResult] = useState<{ key: string; data: T | null; error: string } | null>(null);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    apiRequest<T>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, data, error: "" });
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setResult({ key, data: null, error: reason instanceof Error ? reason.message : "Data gagal dimuat." });
      });
    return () => controller.abort();
  }, [path, key]);
  const current = result?.key === key ? result : null;
  return { data: path ? current?.data ?? null : null, loading: !!path && !current, error: path ? current?.error ?? "" : "" };
}
