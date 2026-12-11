"use client";

import Image from "next/image";
import { Check } from "../Icons";
import Logo from "../Logo";
import { usePublicContent } from "../../lib/public-content";

const POIN = [
  {
    icon: <Check size={18} />,
    judul: "Informasi tanpa kerumitan",
    isi: "Harga, stok, minimum pesanan, dan status tersedia dalam satu alur.",
  },
  {
    icon: <Check size={18} />,
    judul: "Didukung mitra berpengalaman",
    isi: "Pesanan ditangani bersama Barokah Farm yang telah berjalan sejak 2014.",
  },
];

const STAT = [
  { nilai: "2014", label: "Barokah Farm berdiri" },
  { nilai: "3/5 inci", label: "Ukuran bibit patin" },
  { nilai: "Grosir", label: "Sistem pemesanan" },
];

export default function StorySection() {
  const { content } = usePublicContent();
  const about = content?.about;
  const points = about?.points.length ? about.points : POIN.map((point) => point.judul);
  const image = about?.image || "/images/home-slider/slide-01.jpeg";
  return (
    <section className="story" aria-labelledby="judul-cerita">
      <div className="container">
        <div className="story__card">
          <div className="story__media">
            <Image
              src={image}
              alt={about?.name || "Akuarium budidaya ikan"}
              fill
              sizes="(min-width: 900px) 50vw, 100vw"
              className="object-contain"
              unoptimized={image.startsWith("data:")}
            />
            <span className="story__year">
              <span>{about?.info || "Barokah Farm sejak"}</span>
              <strong>{about?.year || "2014"}</strong>
            </span>
          </div>

          <div className="story__content">
            <Logo light className="story__brand" />
            <span className="story__eyebrow">{about?.label || "Fluvia × Barokah Farm"}</span>
            <h2 id="judul-cerita">
              {about?.title || "Pengalaman Barokah Farm sejak 2014, kini terhubung lewat FLUVIA."}
            </h2>
            <p>
              {about?.body || "FLUVIA adalah platform pemesanan digital yang bermitra dengan Barokah Farm, usaha budidaya yang telah berjalan sejak 2014. Kami membantu pelanggan menemukan bibit patin 3/5 inci dan produk pendukung melalui proses yang ringkas, transparan, dan mudah dipahami."}
            </p>

            <div className="story__points">
              {points.map((point, index) => (
                <article className="story__point" key={point}>
                  <span>{POIN[index % POIN.length].icon}</span>
                  <div>
                    <h3>{point}</h3>
                    <p>{POIN[index % POIN.length].isi}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="story__stats">
              {STAT.map((item, index) => (
                <div className="story__stat" key={item.label}>
                  <span className="story__stat-value">{index === 0 ? about?.year || item.nilai : item.nilai}</span>
                  <span className="story__stat-label">{item.label}</span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
