"use client";

import type { ReactNode } from "react";
import { usePublicContent } from "../../lib/public-content";

function FeatureIcon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

const ITEMS = [
  {
    icon: <FeatureIcon><path d="M16.5 7.5C13 4 7 5 3 9c4 4 10 5 13.5 1.5" /><path d="M16 8c2-2 4-2 5-2-1 2-1 4 0 6-2 0-4 0-5-2" /><circle cx="8" cy="8.5" r=".6" fill="currentColor" /></FeatureIcon>,
    judul: "Bibit siap pembesaran",
    isi: "Satu ukuran 3/5 inci",
  },
  {
    icon: <FeatureIcon><path d="M12 3 5 6v5c0 4.7 2.8 8 7 10 4.2-2 7-5.3 7-10V6z" /><path d="m9 12 2 2 4-4" /></FeatureIcon>,
    judul: "Proses terpercaya",
    isi: "Konfirmasi sebelum diproses",
  },
  {
    icon: <FeatureIcon><path d="M3 6h11v10H3z" /><path d="M14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></FeatureIcon>,
    judul: "Pengiriman terencana",
    isi: "Disesuaikan dengan tujuan",
  },
];

export default function FeatureStrip() {
  const { content } = usePublicContent();
  const configured = content?.advantages.filter((item) => item.active);
  const items = configured?.length ? ITEMS.slice(0, configured.length).map((item, index) => ({ ...item, judul: configured[index].title, isi: configured[index].body })) : ITEMS;
  return (
    <div className="features">
      <div className="container">
        <div className="features__card">
          {items.map((item) => (
            <div className="features__item" key={item.judul}>
              {item.icon}
              <div>
                <p className="features__title">{item.judul}</p>
                <p className="features__text">{item.isi}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
