"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { apiRequest } from "./api";

export type ContentEntry = { id: string; title: string; body: string; active: boolean };
export type PublicContent = {
  banners: Array<ContentEntry & { name: string; label: string; primaryText: string; primaryLink: string; secondaryText: string; secondaryLink: string; image: string; imageAlt: string }>;
  advantages: ContentEntry[];
  steps: ContentEntry[];
  faqs: Array<ContentEntry & { category: string }>;
  about: { name: string; label: string; title: string; body: string; year: string; info: string; image: string; points: string[] };
  cta: { label: string; title: string; body: string; button: string; link: string; active: boolean };
  footer: { brand: string; description: string; home: string; products: string; faq: string; feedback: string; phone: string; address: string; hours: string; maps: string; instagram: string; copyright: string; shipping: string };
  featured: string[];
  reviews: string[];
  reviewCount: string;
  reviewOrder: string;
};
export type PublishedReview = { nama: string; kutipan: string; rating: number };
type PublicResponse = { content: PublicContent | null; reviews: PublishedReview[] };
export type PublicInfo = { system: string; business: string; email: string; whatsapp: string; whatsappNumber: string; address: string };
type PublicContentState = { content: PublicContent | null; reviews: PublishedReview[]; publicInfo: PublicInfo | null; loading: boolean; error: string; refresh: () => Promise<void> };

const PublicContentContext = createContext<PublicContentState | null>(null);

export function PublicContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PublicContent | null>(null);
  const [reviews, setReviews] = useState<PublishedReview[]>([]);
  const [publicInfo, setPublicInfo] = useState<PublicInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadContent = useCallback(async () => {
    try {
      const [result, info] = await Promise.all([
        apiRequest<PublicResponse>("/api/v1/konten"),
        apiRequest<PublicInfo>("/api/v1/pengaturan/info"),
      ]);
      setError("");
      setContent(result.content);
      setReviews(result.reviews ?? []);
      setPublicInfo(info);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Konten website gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    await loadContent();
  }, [loadContent]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiRequest<PublicResponse>("/api/v1/konten", { signal: controller.signal }),
      apiRequest<PublicInfo>("/api/v1/pengaturan/info", { signal: controller.signal }),
    ]).then(([result, info]) => {
      if (!controller.signal.aborted) {
        setContent(result.content); setReviews(result.reviews ?? []); setPublicInfo(info);
      }
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Konten gagal dimuat.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  return <PublicContentContext.Provider value={{ content, reviews, publicInfo, loading, error, refresh }}>{children}</PublicContentContext.Provider>;
}

export function usePublicContent() {
  const value = useContext(PublicContentContext);
  if (!value) throw new Error("usePublicContent must be used within PublicContentProvider.");
  return value;
}
