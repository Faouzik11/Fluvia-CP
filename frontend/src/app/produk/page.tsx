"use client";

import Link from "next/link";
import Image from "next/image";
import { use, useState } from "react";
import { clampProductQuantity, DESKRIPSI_KATEGORI_PRODUK, rp } from "../../../lib/data";
import type { Produk } from "../../../lib/types";
import { useCart } from "../../../lib/cart";
import { usePublicProducts } from "../../../lib/products";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { products, loading, error } = usePublicProducts();
  const product = products.find((item) => item.id === id);
  if (!product) {
    return (
      <div className="mx-auto min-h-[60vh] max-w-[1100px] px-5 py-20 text-center">
        <h1 className="text-3xl font-bold">{loading ? "Memuat produk…" : error ? "Katalog belum bisa dimuat" : "Produk tidak ditemukan"}</h1>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <Link href="/produk" className="mt-5 inline-block font-bold text-[#17604f]">Kembali ke katalog →</Link>
      </div>
    );
  }

  return <ProductDetail key={`${product.id}:${product.minimum}`} product={product} />;
}

function ProductDetail({ product }: { product: Produk }) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(product.minimum);
  const [added, setAdded] = useState(false);
  const unavailable = product.stok < product.minimum || product.stok <= 0;
  const clamp = (value: number) => clampProductQuantity(product, value);
  function handleAdd() {
    if (unavailable) return;
    addToCart(product!, clamp(quantity));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1000);
  }

  return (
    <div className="min-h-screen bg-[#fbfbf9] pb-24 font-[family-name:var(--font-dm)] text-[#10302a]">
      <div className="mx-auto max-w-[1080px] px-5 pt-9">
        <Link href="/produk" className="inline-flex items-center gap-2 text-sm font-semibold text-[#52675f]">
          <span aria-hidden="true">←</span> Kembali ke katalog
        </Link>

        <div className="mt-6 grid items-start gap-10 md:grid-cols-[1.08fr_0.92fr]">
          <section className="relative aspect-[1.03/1] overflow-hidden rounded-[20px] bg-[#dcebe4]">
            {product.img ? (
              <Image src={product.img} alt={product.nama} fill sizes="(min-width:768px) 530px, 100vw" className="object-cover" unoptimized={product.img.startsWith("data:")} />
            ) : (
              <div className="absolute inset-0 bg-[#dcebe4]" />
            )}
            <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#17604f]">
              <span className={`h-2 w-2 rounded-full ${unavailable ? "bg-[#c75c4e]" : "bg-[#27a269]"}`} /> {unavailable ? "Stok habis" : "Stok tersedia"}
            </span>
          </section>

          <section className="pt-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1d8a6e]">{product.kategori}</p>
            <h1 className="mt-3 font-[family-name:var(--font-jakarta)] text-[34px] font-semibold leading-tight">{product.nama}</h1>
            <p className="mt-1 text-base text-[#52675f]">{product.spesifikasi}</p>
            <div className="mt-5 flex items-baseline gap-1.5 text-[#17604f]">
              <strong className="font-[family-name:var(--font-jakarta)] text-[28px]">{rp(product.harga)}</strong>
              <span className="text-xs text-[#52675f]">/ {product.satuanHarga}</span>
            </div>
            {product.deskripsi ? (
              <section className="mt-5">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1d8a6e]">Deskripsi</h2>
                <div className="mt-2 space-y-2 text-sm leading-6 text-[#52675f]">
                  {product.deskripsi.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </section>
            ) : (
              <p className="mt-5 text-sm leading-7 text-[#52675f]">{DESKRIPSI_KATEGORI_PRODUK[product.kategori]}</p>
            )}

            {product.kegunaan && (
              <section className="mt-5">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1d8a6e]">Kegunaan</h2>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-[#52675f]">
                  {product.kegunaan.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>
            )}

            {product.aturanPakai && (
              <section className="mt-5">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1d8a6e]">
                  {product.aturanPakaiLabel ?? "Aturan Pakai & Dosis"}
                </h2>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-[#52675f]">
                  {product.aturanPakai.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>
            )}

            <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border border-[#dce6e1]">
              <div className="border-r border-[#dce6e1] p-4">
                <p className="text-[10px] uppercase tracking-wide text-[#52675f]">Ketersediaan</p>
                <b className="mt-1 block text-sm">{product.stok.toLocaleString("id-ID")} {product.satuanStok}</b>
              </div>
              <div className="p-4">
                <p className="text-[10px] uppercase tracking-wide text-[#52675f]">Ambil minimal</p>
                <b className="mt-1 block text-sm">{product.minimum.toLocaleString("id-ID")} {product.satuanStok}</b>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-xl border-l-4 border-[#17604f] bg-[#edf5f0] px-4 py-3 text-xs leading-5 text-[#52675f]">
              <svg className="shrink-0 text-[#17604f]" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>
              Cetakan produk sesuai pesanan dan proses pengiriman dikemas aman untuk perjalanan.
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold">Jumlah pesanan ({product.satuanStok})</p>
              <div className="mt-2 inline-flex overflow-hidden rounded-[10px] border border-[#dce6e1]">
                <button type="button" aria-label="Kurangi jumlah" disabled={unavailable || quantity <= product.minimum} onClick={() => setQuantity(clamp(quantity - product.step))} className="grid h-10 w-10 place-items-center text-lg text-[#17604f] disabled:opacity-40">−</button>
                <input aria-label="Jumlah pesanan" value={quantity.toLocaleString("id-ID")} onChange={(event) => setQuantity(Number(event.target.value.replace(/\D/g, "")) || 0)} onBlur={() => setQuantity(clamp(quantity))} className={`mt-0 h-10 ${product.kategori === "Bibit" ? "w-24" : "w-16"} rounded-none border-0 border-x border-[#dce6e1] px-0 py-0 text-center text-sm font-semibold outline-none`} />
                <button type="button" aria-label="Tambah jumlah" disabled={unavailable || quantity + product.step > product.stok} onClick={() => setQuantity(clamp(quantity + product.step))} className="grid h-10 w-10 place-items-center text-lg text-[#17604f] disabled:opacity-40">+</button>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#e3ebe6] pt-4">
              <span className="text-xs text-[#52675f]">Estimasi subtotal</span>
              <b className="font-[family-name:var(--font-jakarta)] text-xl text-[#10302a]">{rp(product.harga * quantity)}</b>
            </div>
            <button type="button" onClick={handleAdd} disabled={unavailable} className="mt-5 flex h-[50px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#17604f] text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-[#9daaa4]">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 4h2.2l1.6 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L19 8H6"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/></svg>
              {unavailable ? "Stok Habis" : added ? "Ditambahkan ke Keranjang" : "Tambah ke Keranjang"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
