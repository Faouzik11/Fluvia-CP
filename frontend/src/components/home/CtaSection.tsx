"use client";

import Link from "next/link";
import { ArrowRight } from "../Icons";
import { usePublicContent } from "../../lib/public-content";

export default function CtaSection() {
  const { content } = usePublicContent();
  const cta = content?.cta;
  if (cta && !cta.active) return null;
  return (
    <section className="cta" aria-label="Ajakan memesan">
      <div className="container">
        <div className="cta__card">
          <div className="cta__content">
            <span className="cta__eyebrow">{cta?.label || "Siap memulai?"}</span>
            <h2>{cta?.title || "Lengkapi kebutuhan budidaya patin."}</h2>
            <p>{cta?.body || "Pesan bibit 3/5 inci dan tambahkan produk pendukung yang dibutuhkan."}</p>
          </div>
          <Link href={cta?.link || "/produk"} className="btn btn-light">
            {cta?.button || "Mulai pesan bibit"}
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
