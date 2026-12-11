"use client";

import Link from "next/link";
import { SITE } from "../lib/config";
import { usePublicContent } from "../lib/public-content";
import Logo from "./Logo";

export default function Footer() {
  const { content, publicInfo } = usePublicContent();
  const footer = content?.footer;
  const whatsappNumber = publicInfo?.whatsappNumber || SITE.waNumber;
  const whatsappHref = `https://wa.me/${whatsappNumber}`;
  return (
    <footer className="bg-[#10302a] text-white/80 font-[family-name:var(--font-dm)] pt-16 pb-8">
      <div className="mx-auto max-w-[1200px] px-5">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1.2fr] gap-10 pb-12">
          {/* Kiri: Brand & Deskripsi */}
          <div className="flex flex-col items-start text-left">
            <Logo light />
            <p className="mt-4 max-w-[320px] text-[14px] leading-relaxed text-white/60">
              {footer?.description || "Memudahkan pemesanan bibit patin 3/5 inci beserta pakan, vitamin, dan obat ikan."}
            </p>
          </div>

          {/* Kolom JELAJAHI */}
          <div className="flex flex-col items-start text-left">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.14em] text-white/50 mb-4">
              Jelajahi
            </h3>
            <ul className="m-0 p-0 list-none flex flex-col gap-3 text-left w-full">
              <li className="text-left">
                <Link href={footer?.home || "/"} className="text-[14px] text-white/75 hover:text-white transition-colors block text-left">
                  Beranda
                </Link>
              </li>
              <li className="text-left">
                <Link href={footer?.products || "/produk"} className="text-[14px] text-white/75 hover:text-white transition-colors block text-left">
                  Katalog Produk
                </Link>
              </li>
              <li className="text-left">
                <Link href="/pusat-pelanggan" className="text-[14px] text-white/75 hover:text-white transition-colors block text-left">
                  Pusat Pelanggan
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom BANTUAN */}
          <div className="flex flex-col items-start text-left">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.14em] text-white/50 mb-4">
              Bantuan
            </h3>
            <ul className="m-0 p-0 list-none flex flex-col gap-3 text-left w-full">
              <li className="text-left">
                <Link href="/pesanan" className="text-[14px] text-white/75 hover:text-white transition-colors block text-left">
                  Status Pesanan
                </Link>
              </li>
              <li className="text-left">
                <Link href={footer?.faq || "/faq"} className="text-[14px] text-white/75 hover:text-white transition-colors block text-left">
                  FAQ
                </Link>
              </li>
              <li className="text-left">
                <Link href={footer?.feedback || "/feedback"} className="text-[14px] text-white/75 hover:text-white transition-colors block text-left">
                  Feedback &amp; Rating
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom HUBUNGI KAMI */}
          <div className="flex flex-col items-start text-left">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.14em] text-white/50 mb-4">
              Hubungi Kami
            </h3>
            <ul className="m-0 p-0 list-none flex flex-col gap-3 text-left w-full">
              <li className="text-left">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[14px] text-white/75 hover:text-white transition-colors block text-left"
                >
                  WhatsApp {publicInfo?.whatsapp || footer?.phone || "+62 822 4974 1795"}
                </a>
              </li>
              <li className="text-left">
                <Link
                  href="/pusat-pelanggan"
                  className="text-[14px] text-white/75 hover:text-white transition-colors inline-flex items-center gap-1.5 text-left"
                >
                  {publicInfo?.address || footer?.address || "Lihat kontak"} <span aria-hidden="true">→</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Garis tipis dan Bar Bawah */}
        <div className="border-t border-white/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-white/45">
          <p>{footer?.copyright || "© 2025 FLUVIA. All rights reserved."}</p>
          <p>{footer?.brand || "Mitra Barokah Farm yang berdiri sejak 2014"}{footer?.hours ? ` · ${footer.hours}` : ""}</p>
        </div>
      </div>
    </footer>
  );
}
