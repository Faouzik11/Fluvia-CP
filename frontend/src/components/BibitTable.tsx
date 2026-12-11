"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { clampProductQuantity, rp } from "../lib/data";
import type { KategoriProduk, Produk } from "../lib/types";
import { useCart } from "../lib/cart";
import { usePublicProducts } from "../lib/products";

type Filter = "Semua" | KategoriProduk;
const FILTERS: Filter[] = ["Semua", "Bibit", "Pakan", "Vitamin", "Obat Ikan"];

function Svg({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="block shrink-0"
      style={{ width: size, height: size }}
    >
      {children}
    </svg>
  );
}

const CartIcon = () => (
  <Svg size={16}>
    <path d="M3 4h2.2l1.6 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L19 8H6" />
    <circle cx="9" cy="19" r="1.3" />
    <circle cx="17" cy="19" r="1.3" />
  </Svg>
);

const CheckIcon = () => (
  <Svg size={16}>
    <path d="m5 12 4.5 4.5L19 7" />
  </Svg>
);

const FishIcon = () => (
  <Svg size={18}>
    <path d="M3 12c3-4 7-5.5 11-4.5 2 .5 4 2 6 4.5-2 2.5-4 4-6 4.5-4 1-8-.5-11-4.5Z" />
    <path d="M20 12l2-3v6l-2-3Z" />
    <circle cx="16" cy="11" r=".6" fill="currentColor" />
  </Svg>
);

const TruckIcon = () => (
  <Svg size={13}>
    <path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" />
    <circle cx="7" cy="17.5" r="1.5" />
    <circle cx="17" cy="17.5" r="1.5" />
  </Svg>
);

export function ProductCard({ p }: { p: Produk }) {
  return <ProductCardContent key={`${p.id}:${p.minimum}`} p={p} />;
}

function ProductCardContent({ p }: { p: Produk }) {
  const [qty, setQty] = useState(p.minimum);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  const clamp = (v: number) => clampProductQuantity(p, v);
  const unavailable = p.stok < p.minimum || p.stok <= 0;


  function handleAdd() {
    if (unavailable) return;
    addToCart(p, clamp(qty));
    setAdded(true);
    setTimeout(() => setAdded(false), 1000);
  }

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-[16px] border border-[#dce6e1] bg-white font-[family-name:var(--font-dm)] text-[#10302a] shadow-sm transition-shadow duration-200 hover:shadow-md h-full">
      {/* 1. Area gambar (placeholder) - lebar penuh kartu, tinggi sekitar 220px / aspect-[3/2] */}
      <div className="relative aspect-[3/2] w-full bg-[#dcebe4] overflow-hidden">
        {p.img ? (
          <Image
            src={p.img}
            alt={p.nama}
            fill
            sizes="(min-width:1024px) 380px, 50vw"
            className="object-cover"
            unoptimized={p.img.startsWith("data:")}
          />
        ) : (
          <div className="absolute inset-0 bg-[#dcebe4]" />
        )}

        {/* Overlay kiri atas: pill putih "● Tersedia" */}
        <span className={`absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold shadow-sm ${unavailable ? "text-[#8b4b42]" : "text-[#17604f]"}`}>
          <span className={`inline-block h-1.5 w-1.5 rounded-full ${unavailable ? "bg-[#c75c4e]" : "bg-[#26a269]"}`} />
          {unavailable ? "Stok Habis" : "Tersedia"}
        </span>

        {p.grosir && (
          <span className="absolute right-3.5 bottom-3.5 rounded-[6px] bg-[#17604f] px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
            Grosir • Min. {p.minimum.toLocaleString("id-ID")} {p.satuanStok}
          </span>
        )}
      </div>

      {/* Konten kartu */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* 2. Label kategori uppercase & nama produk 20px semibold */}
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1d8a6e]">
            {p.kategori}
          </p>
          <h3 className="mt-1.5 font-[family-name:var(--font-jakarta)] text-[20px] font-semibold leading-[1.3] text-[#10302a]">
            {p.nama}
          </h3>

          {/* 3. Khusus Bibit: pill kecil bg #edf5f0 "Bisa dikirim ke luar Pulau Jawa" di tengah */}
          {p.luarJawa && (
            <div className="mt-3 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#edf5f0] px-3 py-1.5 text-[10px] font-semibold text-[#17604f]">
                <TruckIcon />
                Bisa dikirim ke luar Pulau Jawa
              </span>
            </div>
          )}

          {/* 4. Garis pemisah, lalu 2 kolom: Spesifikasi | Stok, lalu garis pemisah */}
          <div className="mt-4 grid grid-cols-2 border-t border-b border-[#dce6e1] py-3">
            <div className="text-[11px] leading-4 text-[#52675f]">
              Spesifikasi
              <b className="mt-0.5 block text-[13px] font-bold leading-5 text-[#10302a]">
                {p.spesifikasi}
              </b>
            </div>
            <div className="border-l border-[#dce6e1] pl-4 text-[11px] leading-4 text-[#52675f]">
              Stok
              <b className="mt-0.5 block text-[13px] font-bold leading-5 text-[#10302a]">
                {p.stok.toLocaleString("id-ID")} {p.satuanStok}
              </b>
            </div>
          </div>
        </div>

        <div className="mt-4">
          {/* 5. Baris jumlah: kiri "Jumlah (satuan)", kanan stepper [ - | angka | + ] */}
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`qty-${p.id}`}
              className="text-[11px] font-medium text-[#2a423b]"
            >
              Jumlah ({p.satuanStok})
            </label>
            <div className="inline-flex h-[32px] items-center overflow-hidden rounded-[8px] border border-[#cfe3da] bg-[#edf5f0]">
              <button
                type="button"
                aria-label="Kurangi jumlah"
                disabled={unavailable || qty <= p.minimum}
                onClick={() => setQty(clamp(qty - p.step))}
                className="grid h-full w-[30px] place-items-center text-sm font-bold text-[#17604f] transition-colors hover:bg-[#dcefe5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                −
              </button>
              <input
                id={`qty-${p.id}`}
                inputMode="numeric"
                value={qty.toLocaleString("id-ID")}
                onChange={(e) =>
                  setQty(Number(e.target.value.replace(/\D/g, "")) || 0)
                }
                onBlur={() => setQty(clamp(qty))}
                className={`mt-0 h-full appearance-none rounded-none border-0 bg-white py-0 text-center text-xs font-semibold text-[#10302a] outline-none ${p.kategori === "Bibit" ? "w-[90px] px-2" : "w-[46px] px-0"}`}
              />
              <button
                type="button"
                aria-label="Tambah jumlah"
                disabled={unavailable || qty + p.step > p.stok}
                onClick={() => setQty(clamp(qty + p.step))}
                className="grid h-full w-[30px] place-items-center text-sm font-bold text-[#17604f] transition-colors hover:bg-[#dcefe5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          {/* 6. Baris harga: kiri harga besar bold hijau + satuan kecil abu, kanan tombol keranjang hijau */}
          <div className="mt-3.5 flex items-center justify-between gap-3">
            <p className="min-w-0 font-[family-name:var(--font-jakarta)] text-[22px] font-bold text-[#17604f] leading-none">
              {rp(p.harga)}{" "}
              <span className="font-[family-name:var(--font-dm)] text-[11px] font-normal text-[#52675f]">
                / {p.satuanHarga}
              </span>
            </p>
            <button
              type="button"
              onClick={handleAdd}
              disabled={unavailable}
              aria-label={`Tambah ${p.nama} ke keranjang`}
              className="grid h-[36px] w-[36px] shrink-0 place-items-center rounded-[8px] bg-[#17604f] text-white transition-colors duration-150 hover:bg-[#124c3f] disabled:cursor-not-allowed disabled:bg-[#9daaa4]"
            >
              {added ? <CheckIcon /> : <CartIcon />}
            </button>
          </div>

          {/* 7. Garis pemisah, lalu "Lihat detail →" di tengah, bold hijau kecil */}
          <div className="mt-3.5 border-t border-[#dce6e1] pt-3 text-center">
            <Link
              href={`/produk/${p.id}`}
              className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-[#17604f] no-underline transition-colors duration-150 hover:text-[#124c3f]"
            >
              Lihat detail <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function BibitTable() {
  const [filter, setFilter] = useState<Filter>("Semua");
  const { products, loading, error } = usePublicProducts();
  const list = products.filter(
    (p) => filter === "Semua" || p.kategori === filter
  );
  const firstSeedling = products.find((product) => product.kategori === "Bibit");

  return (
    <section className="mx-auto w-full max-w-[1160px] px-5 pt-8 pb-10 font-[family-name:var(--font-dm)] text-[#10302a]">
      {/* Baris atas: jumlah produk yang ditampilkan dan status pembaruan stok */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] text-[#52675f]">
        <p>
          <b className="font-bold text-[#10302a]">{loading ? "Memuat katalog" : `${list.length} produk`}</b>{" "}
          {loading ? "dari backend" : "ditampilkan"}
        </p>
        <p className="inline-flex items-center gap-2 text-[12px] text-[#52675f]">
          <span className="inline-block h-2 w-2 rounded-full bg-[#26a269]" />
          Stok diperbarui secara berkala
        </p>
      </div>

      {/* Banner grosir: kotak bg #edf5f0, border hijau muda, radius sekitar 12px */}
      <div className="mt-5 flex items-center gap-3.5 rounded-[12px] border border-[#cfe3da] bg-[#eef6f2] p-4">
        <div className="grid h-[36px] w-[36px] shrink-0 place-items-center rounded-[8px] bg-[#17604f] text-white">
          <FishIcon />
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-jakarta)] text-[14px] font-bold leading-5 text-[#10302a]">
            Bibit patin dijual khusus grosir
          </h2>
          <p className="mt-0.5 text-[12px] leading-4 text-[#52675f]">
            {firstSeedling ? `Minimum pemesanan bibit adalah ${firstSeedling.minimum.toLocaleString("id-ID")} ${firstSeedling.satuanStok}, dengan penambahan ${firstSeedling.step.toLocaleString("id-ID")} ${firstSeedling.satuanStok}.` : "Ketentuan minimum pemesanan ditampilkan pada detail produk."}
          </p>
        </div>
      </div>

      {/* Filter pill: Semua, Bibit, Pakan, Vitamin, Obat Ikan. Di bawahnya garis pemisah tipis selebar container. */}
      <div
        role="tablist"
        aria-label="Filter kategori"
        className="mt-5 flex flex-wrap gap-2 border-b border-[#dce6e1] pb-5"
      >
        {FILTERS.map((k) => {
          const active = filter === k;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(k)}
              className={`h-[34px] px-[18px] inline-flex items-center justify-center rounded-full text-[13px] font-semibold transition-colors ${
                active
                  ? "bg-[#17604f] text-white"
                  : "border border-[#cfe3da] bg-white text-[#17604f] hover:bg-[#edf5f0]"
              }`}
            >
              {k}
            </button>
          );
        })}
      </div>

      {/* Grid produk: 3 kolom, gap 24px */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {list.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
        {!loading && !error && list.length === 0 && <p className="col-span-full py-8 text-center text-sm text-[#52675f]">Belum ada produk pada kategori ini.</p>}
        {loading && <p className="col-span-full py-8 text-center text-sm text-[#52675f]">Memuat katalog dari backend…</p>}
        {error && <p role="alert" className="col-span-full py-8 text-center text-sm text-red-700">{error}</p>}
      </div>
    </section>
  );
}
