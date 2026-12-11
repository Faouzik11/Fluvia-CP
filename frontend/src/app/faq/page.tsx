"use client";

import { useRef, useState } from "react";
import { FAQ } from "../../lib/data";
import { usePublicContent } from "../../lib/public-content";

function PlusIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="block h-4 w-4 shrink-0" aria-hidden="true">
      {open ? <path d="M5 12h14" /> : <path d="M12 5v14M5 12h14" />}
    </svg>
  );
}

function PackageIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="block h-5 w-5 shrink-0" aria-hidden="true">
      <path d="m4 7 8-4 8 4-8 4-8-4Z" />
      <path d="M4 7v10l8 4 8-4V7M12 11v10" />
    </svg>
  );
}

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const firstFaqRef = useRef<HTMLDivElement>(null);
  const { content } = usePublicContent();
  const faqs = content ? content.faqs.filter((item) => item.active).map((item) => ({ tanya: item.title, jawab: item.body, kategori: item.category })) : FAQ;

  function showFirstQuestion() {
    setOpenIndex(0);
    window.requestAnimationFrame(() => {
      firstFaqRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      firstFaqRef.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="min-h-screen bg-white font-[family-name:var(--font-dm)] text-[#10302a]">
      <section className="flex flex-col items-center justify-center gap-3 border-b border-[#dcebe3] bg-[#edf5f0] px-5 py-16 text-center md:min-h-[220px]">
        <p className="text-[10px] font-bold tracking-[0.18em] text-[#1d8a6e]">PERTANYAAN UMUM</p>
        <h1 className="max-w-[700px] font-[family-name:var(--font-jakarta)] text-[36px] font-bold leading-tight tracking-[-0.03em] md:text-[40px]">
          Informasi yang perlu Anda ketahui
        </h1>
        <p className="max-w-[680px] text-sm leading-6 text-[#52675f] md:text-base">
          Informasi produk, pemesanan, pembayaran, pengiriman, dan status pesanan.
        </p>
      </section>

      <section className="bg-white px-5 py-12 md:py-16">
        <div className="mx-auto grid max-w-[1200px] gap-8 md:grid-cols-[minmax(0,7fr)_minmax(260px,3fr)] md:gap-10">
          <div className="border-t border-[#dfe8e3]">
            {faqs.map((item, index) => {
              const open = openIndex === index;
              return (
                <div key={item.tanya}>
                  {(index === 0 || item.kategori !== faqs[index - 1]?.kategori) && (
                    <h2 className="border-b border-[#dfe8e3] pb-3 pt-8 text-xs font-bold uppercase tracking-[0.16em] text-[#1d8a6e] first:pt-0">
                      {item.kategori}
                    </h2>
                  )}
                  <div ref={index === 0 ? firstFaqRef : undefined} className="border-b border-[#dfe8e3]">
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`faq-answer-${index}`}
                      onClick={() => setOpenIndex(open ? null : index)}
                      className="flex min-h-[70px] w-full items-center justify-between gap-4 text-left transition-colors hover:bg-[#f8fbf9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17604f] focus-visible:ring-offset-2"
                    >
                      <span className="py-5 text-sm font-semibold md:text-[15px]">{item.tanya}</span>
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${open ? "bg-[#edf5f0] text-[#17604f]" : "text-[#6d827a]"}`}>
                        <PlusIcon open={open} />
                      </span>
                    </button>
                    <div
                      id={`faq-answer-${index}`}
                      className="grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-in-out"
                      style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}
                    >
                      <div className="min-h-0">
                        <p className="max-w-[820px] pb-6 pr-10 text-sm leading-6 text-[#52675f]">{item.jawab}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="self-start rounded-[20px] border border-[#dcebe3] bg-[#edf5f0] p-6 text-center shadow-[0_8px_24px_rgba(16,48,42,.04)] md:sticky md:top-24">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#17604f] text-white">
              <PackageIcon />
            </div>
            <h2 className="mt-5 font-[family-name:var(--font-jakarta)] text-xl font-semibold">
              Semua panduan ada di sini
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#52675f]">
              Buka setiap pertanyaan untuk memahami pilihan bibit, pemesanan, konfirmasi, dan pengiriman.
            </p>
            <button
              type="button"
              onClick={showFirstQuestion}
              className="mt-6 w-full rounded-lg bg-[#17604f] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#124d40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17604f] focus-visible:ring-offset-2"
            >
              Mulai dari Pertanyaan Pertama
            </button>
          </aside>
        </div>
      </section>
    </div>
  );
}
