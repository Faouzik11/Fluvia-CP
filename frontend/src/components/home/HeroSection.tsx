"use client";

import Link from "next/link";
import { ArrowRight, Check, Leaf } from "../Icons";
import HeroSlider from "./HeroSlider";
import { usePublicContent } from "../../lib/public-content";

export default function HeroSection() {
  const { content } = usePublicContent();
  const banner = content?.banners.find((item) => item.active);
  return (
    <section className="hero" aria-label="Pengantar Fluvia">
      <div className="hero__backdrop" aria-hidden />
      <div className="hero__ripples" aria-hidden />

      <div className="container hero__inner">
        <div className="hero__copy">
          <span className="hero__badge">
            <Leaf size={14} />
            {banner?.label || "Mitra budidaya: Barokah Farm, berdiri sejak 2014"}
          </span>

          <h1>{banner?.title || "Langkah awal budidaya patin dimulai dari bibit yang tepat."}</h1>

          <p className="hero__lede">
            {banner?.body || "Bibit patin ukuran 3/5 inci untuk kebutuhan pembesaran, dilengkapi pakan, vitamin, dan obat pendukung budidaya."}
          </p>

          <div className="hero__actions">
            <Link href={banner?.primaryLink || "/#produk"} className="btn btn-primary hero__catalog-btn">
              {banner?.primaryText || "Lihat Katalog Produk"}
              <ArrowRight size={16} />
            </Link>
            <Link href={banner?.secondaryLink || "/#faq"} className="btn btn-outline-light">
              {banner?.secondaryText || "Baca FAQ"}
            </Link>
          </div>

          <div className="hero__proof">
            <span>
              <Check size={14} />
              Ukuran 3/5 inci
            </span>
            <span>
              <Check size={14} />
              Konfirmasi langsung
            </span>
          </div>
        </div>

        <HeroSlider />
      </div>
    </section>
  );
}
