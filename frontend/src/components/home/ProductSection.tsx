"use client";

import Link from "next/link";
import { ProductCard } from "../BibitTable";
import { ArrowRight } from "../Icons";
import { usePublicProducts } from "../../lib/products";
import { usePublicContent } from "../../lib/public-content";

export default function ProductSection() {
  const { products, loading, error } = usePublicProducts();
  const { content } = usePublicContent();
  const featured = content?.featured.map((id) => products.find((product) => product.id === id)).filter((product): product is (typeof products)[number] => Boolean(product));
  const displayedProducts = featured?.length ? featured : products.slice(0, 3);
  return (
    <section className="products landing-section" id="produk" aria-labelledby="judul-produk">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Pilihan bibit anda</span>
            <h2 id="judul-produk">Pilihan utama untuk memulai budidaya</h2>
          </div>
          <Link href="/produk" className="link-arrow">
            Lihat semua produk
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="products__grid">
          {displayedProducts.slice(0, 3).map((produk) => (
            <ProductCard key={produk.id} p={produk} />
          ))}
          {loading && <p>Memuat produk dari backend…</p>}
          {error && <p role="alert">{error}</p>}
          {!loading && !error && !displayedProducts.length && <p>Belum ada produk tersedia.</p>}
        </div>
      </div>
    </section>
  );
}
