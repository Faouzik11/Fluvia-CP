"use client";

import Link from "next/link";
import { ArrowRight, Plus, Minus } from "../Icons";
import { FAQ } from "../../lib/data";
import { usePublicContent } from "../../lib/public-content";

export default function VoicesFaqSection() {
  const { content, reviews } = usePublicContent();
  const faqs = content ? content.faqs.filter((item) => item.active).map((item) => ({ tanya: item.title, jawab: item.body })) : FAQ;
  return (
    <section className="voices landing-section" id="faq" aria-labelledby="judul-pengalaman">
      <div className="container voices__grid">
        <div className="voices__left">
          <span className="eyebrow">PENGALAMAN PELANGGAN</span>
          <h2 id="judul-pengalaman">Informasi jelas, proses lebih tenang.</h2>
          <p>
            Kami merancang setiap langkah agar pelanggan memahami kebutuhan yang dipesan dan
            apa yang terjadi selanjutnya.
          </p>

          <div className="voices__cards">
            {reviews.map((review) => (
              <article className="quote" key={`${review.nama}-${review.kutipan}`}>
                <div className="quote__stars" aria-label={`${review.rating} dari 5 bintang`}>
                  {Array.from({ length: 5 }, (_, star) => (
                    <span key={star} aria-hidden="true" className={star < review.rating ? "" : "text-white/30"}>★</span>
                  ))}
                </div>
                <p className="quote__text">&ldquo;{review.kutipan}&rdquo;</p>
                <div className="quote__person">
                  <span className="quote__avatar" aria-hidden />
                  <span>
                    <span className="quote__name">{review.nama}</span>
                    <span className="quote__role">Pelanggan FLUVIA</span>
                  </span>
                </div>
              </article>
            ))}
            {!reviews.length && <p className="text-sm text-[#52675f]">Belum ada ulasan pelanggan yang dipublikasikan.</p>}
          </div>

          <Link href="/feedback" className="voices__more link-arrow">
            Lihat feedback pelanggan
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="faq-card">
          <div className="faq-card__head">
            <div>
              <p className="faq-card__title">Sebelum Anda memesan</p>
            </div>
            <Link href="/faq" className="faq-card__all">
              Semua FAQ <ArrowRight size={14} />
            </Link>
          </div>

          {faqs.slice(0, 4).map((item, index) => (
            <details className="faq-item" key={item.tanya} open={index === 0}>
              <summary>
                <span>{item.tanya}</span>
                <span className="faq-item__icon">
                  <Plus size={16} className="faq-item__plus" />
                  <Minus size={16} className="faq-item__minus" />
                </span>
              </summary>
              <p>{item.jawab}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
