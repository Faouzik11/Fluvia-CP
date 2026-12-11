"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "../Icons";
import { usePublicContent } from "../../lib/public-content";

const SLIDES = [
  { label: "Akuarium budidaya ikan", image: "/images/home-slider/slide-01.jpeg" },
  { label: "Fasilitas pemeliharaan ikan", image: "/images/home-slider/slide-02.jpeg" },
  { label: "Persiapan pengemasan", image: "/images/home-slider/slide-03.jpeg" },
  { label: "Pengiriman bibit", image: "/images/home-slider/slide-04.jpeg" },
  { label: "Pakan budidaya", image: "/images/home-slider/slide-05.jpeg" },
  { label: "Packing ikan untuk perjalanan", image: "/images/home-slider/slide-06.jpeg" },
];

const AUTOPLAY_MS = 6000;

export default function HeroSlider() {
  const [position, setIndex] = useState(0);
  const { content } = usePublicContent();
  const slides = useMemo(() => {
    const configured = content?.banners.filter((banner) => banner.active && banner.image).map((banner) => ({ label: banner.imageAlt || banner.name || banner.title, image: banner.image })) ?? [];
    return configured.length ? configured : SLIDES;
  }, [content?.banners]);

  const index = position % slides.length;

  const go = useCallback((next: number) => {
    setIndex((next + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [slides.length]);


  return (
    <div className="hero__media">
      {slides.map((slide, i) => (
        <div
          key={slide.label}
          className="hero__slide"
          data-active={i === index}
          aria-hidden={i !== index}
        >
          <Image
            src={slide.image}
            alt={slide.label}
            fill
            sizes="(min-width: 900px) 45vw, 100vw"
            className="object-cover"
            unoptimized={slide.image.startsWith("data:")}
          />
          <span className="hero__slide-label">{slide.label}</span>
        </div>
      ))}

      <div className="hero__media-nav">
        <div className="hero__dots">
          {slides.map((slide, i) => (
            <button
              key={slide.label}
              type="button"
              className="hero__dot"
              data-active={i === index}
              aria-label={`Tampilkan ${slide.label}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>

        {slides.length > 1 && <div className="hero__arrows">
          <button
            type="button"
            className="hero__arrow"
            aria-label="Gambar sebelumnya"
            onClick={() => go(index - 1)}
          >
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            className="hero__arrow"
            aria-label="Gambar berikutnya"
            onClick={() => go(index + 1)}
          >
            <ArrowRight size={16} />
          </button>
        </div>}
      </div>
    </div>
  );
}
