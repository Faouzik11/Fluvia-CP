"use client";

import { LANGKAH_PESAN } from "../../lib/data";
import { usePublicContent } from "../../lib/public-content";

export default function HowToSection() {
  const { content } = usePublicContent();
  const configured = content?.steps.filter((item) => item.active);
  const steps = configured?.length ? configured.map((item) => ({ judul: item.title, isi: item.body })) : LANGKAH_PESAN;
  return (
    <section className="howto landing-section" id="cara-pesan" aria-labelledby="judul-cara">
      <div className="container">
        <div className="howto__head">
          <span className="eyebrow">Cara memesan</span>
          <h2 id="judul-cara">Dari memilih kebutuhan hingga siap dikirim</h2>
          <p>Empat langkah sederhana dengan konfirmasi manusia di setiap pesanan.</p>
        </div>

        <ol className="howto__grid">
          {steps.map((langkah, i) => (
            <li className="howto__step" key={langkah.judul}>
              <span className="howto__num">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="howto__title">{langkah.judul}</h3>
              <p className="howto__text">{langkah.isi}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
