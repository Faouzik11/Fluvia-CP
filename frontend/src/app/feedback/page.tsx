"use client";

import { FormEvent, useState } from "react";
import { useNotifications } from "../../components/NotificationProvider";
import { apiRequest } from "../../lib/api";
import { usePublicContent } from "../../lib/public-content";

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="block h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export default function FeedbackPage() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [publishConsent, setPublishConsent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { notify } = useNotifications();
  const { reviews } = usePublicContent();

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !comment.trim() || rating === 0) {
      setError("Nama, rating, dan komentar wajib diisi.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await apiRequest<{ id: number }>("/api/v1/feedback", {
        method: "POST",
        body: { name, comment, rating, publishConsent },
      });
      notify("Terima kasih. Feedback berhasil disimpan.");
      setName("");
      setComment("");
      setRating(0);
      setPublishConsent(false);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Feedback gagal dikirim. Coba lagi.";
      setError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#071c16] font-[family-name:var(--font-dm)] text-green-800">
      <section className="flex flex-col items-center justify-center gap-3 border-b border-[#dcebe3] bg-[#edf5f0] px-5 py-14 text-center md:min-h-[220px]">
        <p className="text-[10px] font-bold tracking-[0.18em] text-[#1d8a6e]">FEEDBACK &amp; RATING</p>
        <h1 className="max-w-[750px] font-[family-name:var(--font-jakarta)] text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#10302a] md:text-[44px]">
          Pengalaman Anda membantu kami bertumbuh
        </h1>
        <p className="max-w-[680px] text-sm leading-6 text-[#52675f] md:text-base">
          Bagikan pengalaman pemesanan bersama FLUVIA tanpa perlu membuat akun.
        </p>
      </section>

      <section className="bg-[#071c16] px-5 py-12 md:py-16">
        <div className="mx-auto grid max-w-[1200px] items-start gap-10 md:grid-cols-[350px_minmax(0,1fr)] lg:gap-16">
          <form onSubmit={submitFeedback} className="rounded-[18px] bg-white p-6 text-[#10302a] shadow-[0_18px_50px_rgba(0,0,0,.18)] md:p-7">
            <h2 className="font-[family-name:var(--font-jakarta)] text-xl font-bold">Berikan penilaian</h2>

            <fieldset className="mt-6 border-0 p-0">
              <legend className="mb-2 text-xs font-bold">Rating</legend>
              <div className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = star <= (hoverRating || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Berikan ${star} bintang`}
                      aria-pressed={rating === star}
                      onMouseEnter={() => setHoverRating(star)}
                      onFocus={() => setHoverRating(star)}
                      onBlur={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17604f]"
                    >
                      <svg viewBox="0 0 24 24" className="block h-6 w-6 shrink-0" aria-hidden="true" fill={filled ? "#e9a23b" : "none"} stroke={filled ? "#e9a23b" : "#97a29d"} strokeWidth="1.5">
                        <path d="m12 2.8 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 2.8Z" />
                      </svg>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label htmlFor="feedback-name" className="mt-6 block text-xs font-bold">Nama</label>
            <input
              id="feedback-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nama Anda"
              className="mt-2 h-11 w-full rounded-lg border border-[#d8e3de] px-3 text-sm outline-none placeholder:text-[#9ba6a1] focus:border-[#17604f]"
            />

            <label htmlFor="feedback-comment" className="mt-5 block text-xs font-bold">Komentar</label>
            <textarea
              id="feedback-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Ceritakan pengalaman Anda..."
              rows={5}
              className="mt-2 w-full resize-none rounded-lg border border-[#d8e3de] px-3 py-3 text-sm outline-none placeholder:text-[#9ba6a1] focus:border-[#17604f]"
            />

            <label className="mt-4 flex items-start gap-2 text-xs leading-5 text-[#52675f]">
              <input type="checkbox" checked={publishConsent} onChange={(event) => setPublishConsent(event.target.checked)} className="mt-1" />
              Saya mengizinkan komentar ini ditampilkan sebagai ulasan di website.
            </label>

            {error && <p role="alert" className="mt-3 text-xs font-semibold text-red-600">{error}</p>}

            <button type="submit" disabled={loading} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#96aca3] text-sm font-semibold text-white transition-colors hover:bg-[#17604f] disabled:cursor-wait disabled:opacity-70">
              {loading ? "Mengirim..." : "Kirim Feedback"}
              {!loading && <ArrowIcon />}
            </button>
          </form>

          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#43a18a]">CERITA PELANGGAN</p>
            <h2 className="mt-2 max-w-[580px] font-[family-name:var(--font-jakarta)] text-[32px] font-semibold leading-tight tracking-[-0.02em]">
              Dipercaya oleh mitra budidaya
            </h2>
            <div className="mt-8 grid gap-4">
              {reviews.map((review) => (
                <article key={`${review.nama}-${review.kutipan}`} className="rounded-[18px] bg-white p-5 text-[#52675f]">
                  <div aria-label={`${review.rating} dari 5 bintang`} className="flex gap-0.5 text-base tracking-[-2px]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} className={star <= review.rating ? "text-[#e9a23b]" : "text-[#d9dedb]"} aria-hidden="true">★</span>
                    ))}
                  </div>
                  <p className="mt-3 text-[14px] leading-6">&ldquo;{review.kutipan}&rdquo;</p>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#edf5f0] text-sm font-bold text-[#17604f]">{review.nama.trim().charAt(0).toUpperCase()}</span>
                    <span>
                      <span className="block text-xs font-bold text-[#10302a]">{review.nama}</span>
                      <span className="block text-[10px] text-[#52675f]">Pelanggan FLUVIA</span>
                    </span>
                  </div>
                </article>
              ))}
              {!reviews.length && <p className="rounded-[18px] bg-white p-5 text-sm text-[#52675f]">Belum ada ulasan yang dipublikasikan.</p>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
