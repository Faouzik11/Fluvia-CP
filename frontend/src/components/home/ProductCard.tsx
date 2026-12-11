"use client";

import { useState } from "react";
import Link from "next/link";
import type { ProdukBibit } from "../../lib/types";
import { LABEL_STOK } from "../../lib/data";
import { ArrowRight, Bag, Fish } from "../Icons";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const stockClass: Record<ProdukBibit["status"], string> = {
  tersedia: "product__stock",
  menipis: "product__stock product__stock--low",
  habis: "product__stock product__stock--empty",
};

export default function ProductCard({ produk }: { produk: ProdukBibit }) {
  const habis = produk.status === "habis";
  const [qty, setQty] = useState(1);

  const pesanHref = `/pesanan?ukuran=${encodeURIComponent(produk.ukuran)}&jumlah=${qty}`;

  return (
    <article className="product">
      <div className="product__media">
        {produk.badge && (
          <span className={`product__tag${produk.status === "menipis" ? " product__tag--alt" : ""}`}>
            {produk.badge}
          </span>
        )}
        <span className={stockClass[produk.status]}>
          <i />
          {produk.status === "habis" ? "Stok habis" : `Stok ${produk.stok.toLocaleString("id-ID")}`}
        </span>
        <Fish className="product__empty-icon" size={96} />
      </div>

      <div className="product__body">
        <div>
          {produk.kategori && <span className="product__category">{produk.kategori}</span>}
          <h3 className="product__title">{produk.nama}</h3>
          {produk.keteranganStok && (
            <p className="product__availability">
              <Fish size={12} />
              {produk.keteranganStok}
            </p>
          )}
        </div>

        <dl className="product__specs">
          <div>
            <dt className="product__spec-label">Ukuran</dt>
            <dd className="product__spec-value">{produk.ukuran}</dd>
          </div>
          <div>
            <dt className="product__spec-label">Harga</dt>
            <dd className="product__spec-value">{rupiah.format(produk.harga)}/ekor</dd>
          </div>
        </dl>

        <div className="product__buy">
          <div className="stepper" aria-label={`Jumlah ${produk.nama} ${produk.ukuran}`}>
            <button
              type="button"
              onClick={() => setQty((v) => Math.max(1, v - 1))}
              disabled={habis || qty <= 1}
              aria-label="Kurangi jumlah"
            >
              &minus;
            </button>
            <output>{qty}</output>
            <button
              type="button"
              onClick={() => setQty((v) => v + 1)}
              disabled={habis}
              aria-label="Tambah jumlah"
            >
              +
            </button>
          </div>

          <p className="product__price">
            {rupiah.format(produk.harga * qty)}
            <small>{habis ? LABEL_STOK.habis : "estimasi sebelum ongkir"}</small>
          </p>

          {habis ? (
            <span className="product__cta product__cta--disabled" aria-disabled>
              <Bag size={16} />
            </span>
          ) : (
            <Link href={pesanHref} className="product__cta" aria-label={`Pesan ${produk.ukuran}`}>
              <Bag size={16} />
            </Link>
          )}
        </div>

        <Link href={habis ? "/#produk" : pesanHref} className="product__detail">
          {habis ? "Cek ukuran lain" : "Lihat detail"}
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
