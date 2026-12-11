"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useRef, useState } from "react";
import { useCart } from "../../lib/cart";
import { normalizeWhatsApp, type CustomerData, type PaymentMethod } from "../../lib/orders";
import { rp } from "../../lib/data";
import CartProductImage from "../../components/CartProductImage";
import { usePublicProducts } from "../../lib/products";

const field = "h-10 w-full rounded-[10px] border border-[#dce6e1] bg-white px-3 text-xs text-[#10302a] placeholder:text-[#99a39f] outline-none focus:border-[#17604f]";
const emptyErrors: Record<string, string> = {};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, removeItem, clearCart, total } = useCart();
  const { products, loading: catalogLoading, error: catalogError } = usePublicProducts();
  const catalogReady = !catalogLoading && !catalogError;
  const hasBibit = items.some((item) => item.kategori === "bibit");
  const invalidQuantity = catalogReady && items.some((item) => {
    const current = products.find((product) => product.id === item.id);
    return !current || item.qty < current.minimum || item.qty > current.stok || (item.qty - current.minimum) % current.step !== 0;
  });
  const changedPrice = catalogReady && items.some((item) => products.find((product) => product.id === item.id)?.harga !== item.harga);
  const [method, setMethod] = useState<PaymentMethod>("dp");
  const [customer, setCustomer] = useState<CustomerData>({ nama: "", whatsapp: "", alamat: "", kota: "", provinsi: "", area: "Pulau Jawa", catatan: "" });
  const [errors, setErrors] = useState<Record<string, string>>(emptyErrors);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const checkoutRequest = useRef<{ fingerprint: string; id: string } | null>(null);

  const bibit = items.filter((item) => item.kategori === "bibit").reduce((sum, item) => sum + item.harga * item.qty, 0);
  const pendukung = items.filter((item) => item.kategori !== "bibit").reduce((sum, item) => sum + item.harga * item.qty, 0);
  const effectiveMethod: PaymentMethod = hasBibit ? method : "lunas";
  const dpBibit = Math.round(bibit * 0.5);
  const dibayar = effectiveMethod === "dp" ? dpBibit + pendukung : total;
  const sisa = effectiveMethod === "dp" ? bibit - dpBibit : 0;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setServerError("");
    const nextErrors: Record<string, string> = {};
    if (!customer.nama.trim()) nextErrors.nama = "Nama lengkap wajib diisi.";
    const normalizedWhatsapp = customer.whatsapp.replace(/[\s()+-]/g, "");
    const whatsappDigits = normalizedWhatsapp.startsWith("62")
      ? normalizedWhatsapp.slice(2)
      : normalizedWhatsapp.startsWith("0")
        ? normalizedWhatsapp.slice(1)
        : "";
    if (!/^(?:0\d{9,13}|62\d{9,13})$/.test(normalizedWhatsapp) || whatsappDigits.length < 9 || whatsappDigits.length > 13) {
      nextErrors.whatsapp = "Masukkan nomor WhatsApp Indonesia yang valid.";
    }
    if (!customer.alamat.trim()) nextErrors.alamat = "Alamat lengkap wajib diisi.";
    if (!customer.kota.trim()) nextErrors.kota = "Kota/Kabupaten wajib diisi.";
    if (!customer.provinsi.trim()) nextErrors.provinsi = "Provinsi wajib diisi.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.getElementById(`checkout-${Object.keys(nextErrors)[0]}`)?.focus();
      return;
    }

    const payload = {
      customer: { ...customer, whatsapp: normalizedWhatsapp },
      items: items.map(({ id, qty, harga }) => ({ id, qty, harga })),
      paymentMethod: effectiveMethod,
    };
    const fingerprint = JSON.stringify(payload);
    if (!checkoutRequest.current || checkoutRequest.current.fingerprint !== fingerprint) {
      checkoutRequest.current = { fingerprint, id: crypto.randomUUID() };
    }
    const request = checkoutRequest.current;
    if (!request) {
      setServerError("Checkout belum siap. Muat ulang halaman lalu coba lagi.");
      return;
    }
    const requestId = request.id;

    setSubmitting(true);
    try {
      const response = await fetch("/api/v1/pesanan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, requestId }),
      });
      const result = await response.json().catch(() => null) as {
        detail?: string;
        nomor?: string;
        status?: "menunggu_konfirmasi";
        total?: number;
        totalBibit?: number;
        totalPendukung?: number;
        dibayarSekarang?: number;
        sisa?: number;
        items?: typeof items;
      } | null;

      if (!response.ok) {
        throw new Error(result?.detail ?? "Pesanan belum berhasil disimpan. Periksa koneksi lalu coba lagi.");
      }
      if (!result?.nomor || !Array.isArray(result.items)) {
        throw new Error("Backend memberi jawaban yang belum lengkap. Pesanan mungkin sudah tersimpan; coba kirim ulang dengan data yang sama.");
      }

      sessionStorage.setItem("fluvia-checkout-receipt", JSON.stringify({ nomor: result.nomor, whatsapp: normalizeWhatsApp(customer.whatsapp) }));
      clearCart();
      router.push(`/konfirmasi?order=${encodeURIComponent(result.nomor)}`);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Pesanan belum berhasil disimpan. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return <div className="min-h-[60vh] bg-[#fbfbf9] px-5 py-20 text-center text-[#10302a]">
      <h1 className="font-[family-name:var(--font-jakarta)] text-3xl font-bold">Keranjang masih kosong</h1>
      <Link href="/produk" className="mt-6 inline-flex rounded-xl bg-[#17604f] px-6 py-3 font-semibold text-white">Ke halaman Produk</Link>
    </div>;
  }

  if (invalidQuantity || changedPrice) {
    return <div className="min-h-[60vh] bg-[#fbfbf9] px-5 py-20 text-center text-[#10302a]">
      <h1 className="font-[family-name:var(--font-jakarta)] text-3xl font-bold">Pesanan perlu diperiksa</h1>
      <p className="mt-3 text-sm text-[#52675f]">Periksa jumlah, stok, dan harga produk di keranjang sebelum melanjutkan.</p>
      <Link href="/keranjang" className="mt-6 inline-flex rounded-xl bg-[#17604f] px-6 py-3 font-semibold text-white">Kembali ke keranjang</Link>
    </div>;
  }

  const inputProps = (key: keyof CustomerData) => ({ value: customer[key], onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setCustomer((current) => ({ ...current, [key]: event.target.value })) });

  return (
    <div className="checkout-page min-h-screen bg-[#fbfbf9] font-[family-name:var(--font-dm)] text-[#10302a]">
      <section className="flex h-[120px] flex-col items-center justify-center border-b border-[#dcebe3] bg-[#edf7f1] px-5 text-center">
        <p className="text-[10px] font-bold tracking-[0.18em] text-[#1d8a6e]">CHECKOUT</p>
        <h1 className="mt-1 font-[family-name:var(--font-jakarta)] text-[30px] font-bold leading-tight text-[#10302a]">Lengkapi informasi pengiriman</h1>
        <p className="mt-2 text-xs text-[#52675f]">Pilih pembayaran bibit, lalu konfirmasikan pesanan melalui WhatsApp.</p>
      </section>
      <div className="mx-auto max-w-[930px] px-5 py-5">
        <ol className="mx-auto mb-10 flex w-full items-center justify-center whitespace-nowrap">
          {["Data Pelanggan", "Metode Pembayaran", "Konfirmasi"].map((label, index) => (
            <li key={label} className={`flex items-center whitespace-nowrap text-[10px] font-bold sm:text-xs ${index === 2 ? "text-[#84938e]" : "text-[#17604f]"}`}>
              {index > 0 && <span className="mx-1 h-px w-2 bg-[#cfe3da] sm:mx-3 sm:w-16" />}
              <span className={`mr-1 grid h-6 w-6 place-items-center rounded-full text-xs sm:mr-2 sm:h-7 sm:w-7 ${index === 2 ? "bg-[#edf0ee] text-[#84938e]" : "bg-[#17604f] text-white"}`}>{index + 1}</span>
              <span>{label}</span>
            </li>
          ))}
        </ol>
        <form onSubmit={submit} className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0 space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-[#cfe3da] bg-[#edf5f0] px-5 py-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[18px] bg-[#17604f] text-white">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="17" r="2"/><circle cx="18" cy="17" r="2"/></svg>
              </span>
              <div><h2 className="font-semibold">Informasi pengiriman</h2><p className="mt-1 text-xs leading-5 text-[#52675f]">Ongkos dan jadwal pengiriman belum termasuk total. Pengiriman luar Jawa tersedia melalui pesawat dengan kemasan tambahan.</p></div>
            </div>
            <section className="rounded-2xl border border-[#dce6e1] bg-white p-5">
              <CardHeader number="01" title="Data pelanggan & pengiriman" subtitle="Pastikan nomor WhatsApp aktif untuk memudahkan konfirmasi." />
              <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                <FormField id="checkout-nama" label="Nama lengkap" error={errors.nama}><input id="checkout-nama" placeholder="Masukkan nama lengkap" className={field} {...inputProps("nama")} /></FormField>
                <FormField id="checkout-whatsapp" label="Nomor WhatsApp" error={errors.whatsapp}><input id="checkout-whatsapp" inputMode="tel" placeholder="Contoh: 0812 3456 7890" className={field} {...inputProps("whatsapp")} /></FormField>
                <FormField id="checkout-alamat" label="Alamat lengkap" error={errors.alamat} className="sm:col-span-2"><textarea id="checkout-alamat" rows={3} placeholder="Nama jalan, nomor, kecamatan, dan detail lokasi" className={`${field} min-h-[96px] resize-y`} {...inputProps("alamat")} /></FormField>
                <FormField id="checkout-kota" label="Kota / Kabupaten" error={errors.kota}><input id="checkout-kota" placeholder="Kota atau kabupaten" className={field} {...inputProps("kota")} /></FormField>
                <FormField id="checkout-provinsi" label="Provinsi" error={errors.provinsi}><input id="checkout-provinsi" placeholder="Provinsi" className={field} {...inputProps("provinsi")} /></FormField>
                <fieldset className="sm:col-span-2">
                  <legend className="text-[13px] font-bold">Area pengiriman</legend>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {([
                      ["Pulau Jawa", "Pengiriman darat sesuai tujuan."],
                      ["Luar Pulau Jawa", "Pengiriman pesawat dan kemasan tambahan."],
                    ] as const).map(([area, description]) => (
                      <label key={area} className={`relative flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${customer.area === area ? "border-2 border-[#17604f] bg-[#edf5f0]" : "border border-[#dce6e1]"}`}>
                        <input className="sr-only" type="radio" checked={customer.area === area} onChange={() => setCustomer((current) => ({ ...current, area }))} />
                        <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${customer.area === area ? "border-[#17604f]" : "border-[#aebbb6]"}`}>{customer.area === area && <span className="block h-2 w-2 rounded-full bg-[#17604f]" />}</span>
                        <span><b className="block text-sm">{area}</b><small className="mt-1 block text-xs leading-4 text-[#52675f]">{description}</small></span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <FormField id="checkout-catatan" label="Catatan pesanan" optional className="sm:col-span-2"><textarea id="checkout-catatan" rows={3} placeholder="Catatan tambahan untuk pesanan ini" className={`${field} min-h-[80px] resize-y`} {...inputProps("catatan")} /></FormField>
              </div>
            </section>
            {hasBibit && <section className="rounded-2xl border border-[#dce6e1] bg-white p-5">
              <CardHeader number="02" title="Metode pembayaran bibit" subtitle="Pilih pembayaran lunas atau DP 50% untuk seluruh bibit di keranjang." />
              <div className="mt-5 border-l-4 border-[#17604f] bg-[#edf5f0] px-4 py-4">
                <div className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#d9ede4] text-[#17604f]">✓</span><div><b className="text-sm">DP khusus untuk pembelian bibit ikan</b><p className="mt-1 text-xs leading-5 text-[#52675f]">DP adalah pembayaran awal sebesar 50% dari total bibit ikan. Sisa 50% dibayarkan setelah detail pesanan dikonfirmasi melalui WhatsApp dan sebelum pengiriman. Pakan, vitamin, dan obat ikan tidak termasuk fasilitas DP.</p></div></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {([
                  ["lunas", "Bayar Lunas", "Bayar seluruh total pesanan sekarang.", total],
                  ["dp", "Bayar DP Bibit", "Bayar 50% harga bibit sekarang, sisanya sebelum pengiriman.", dpBibit + pendukung],
                ] as const).map(([value, title, description, amount]) => (
                  <label key={value} className={`relative cursor-pointer rounded-xl border p-4 ${effectiveMethod === value ? "border-2 border-[#17604f] bg-[#edf5f0]" : "border border-[#dce6e1]"}`}>
                    <input className="sr-only" type="radio" checked={effectiveMethod === value} onChange={() => setMethod(value)} />
                    <div className="flex gap-3"><span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${effectiveMethod === value ? "border-[#17604f]" : "border-[#aebbb6]"}`}>{effectiveMethod === value && <span className="block h-2 w-2 rounded-full bg-[#17604f]" />}</span><span><b className="block text-sm">{title}</b><small className="mt-1 block text-xs leading-4 text-[#52675f]">{description}</small></span></div>
                    <b className="mt-4 block text-xl text-[#17604f]">{rp(amount)}</b>
                  </label>
                ))}
              </div>
              <div className="mt-4 rounded-lg bg-[#f2f4f3] px-4 py-3 text-xs text-[#52675f]">✓ Pakan, vitamin, dan obat ikan dibayar lunas bersama pembayaran pertama.</div>
            </section>}
          </div>
          <aside className="h-fit rounded-2xl border border-[#dce6e1] bg-white p-4 lg:sticky lg:top-24">
            <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-semibold">Ringkasan Pembayaran</h2>
            <div className="mt-4 divide-y divide-[#e4ebe7]">
              {items.map((item) => (
                <div key={item.id} className="flex items-start gap-3 py-3">
                  <CartProductImage item={item} className="h-12 w-12" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3 text-sm">
                      <b className="min-w-0 break-words">{item.nama}</b>
                      <b className="shrink-0">{rp(item.harga * item.qty)}</b>
                    </div>
                    <div className="mt-1 flex items-start justify-between gap-3">
                      <p className="text-xs leading-5 text-[#52675f]">{item.qty.toLocaleString("id-ID")} {item.satuan} • {item.keterangan}</p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="shrink-0 text-xs font-semibold text-[#a14848] hover:text-[#7d2f2f] hover:underline"
                        aria-label={`Hapus ${item.nama} dari keranjang`}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Summary label="Total Bibit" value={rp(bibit)} /><Summary label="Produk Pendukung" value={rp(pendukung)} /><Summary label="Subtotal" value={rp(total)} />
            <div className="mt-3 border-t border-[#dce6e1] pt-3"><Summary label="Total Pesanan" value={rp(total)} /><Summary label="Metode Pembayaran" value={effectiveMethod === "dp" ? "DP 50%" : "Lunas"} /></div>
            <div className="mt-3 rounded-xl bg-[#17604f] px-4 py-4 text-white"><p className="text-[10px] font-bold tracking-[0.12em] text-white/75">DIBAYAR SEKARANG</p><p className="mt-1 font-[family-name:var(--font-jakarta)] text-[28px] font-bold">{rp(dibayar)}</p></div>
            <Summary label="Sisa Pembayaran" value={rp(sisa)} />
            {catalogError && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">Katalog belum dapat dimuat. Harga dan ketersediaan akan diperiksa kembali saat pesanan dikirim.</p>}
            {serverError && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs leading-5 text-red-700">{serverError}</p>}
            <button type="submit" disabled={submitting} className="mt-4 h-12 w-full rounded-xl bg-[#17604f] px-5 font-bold text-white disabled:cursor-wait disabled:opacity-60">{submitting ? "Menyimpan pesanan..." : "Buat Pesanan →"}</button>
            <p className="mt-3 text-center text-[11px] leading-4 text-[#52675f]">Konfirmasi pembayaran melalui WhatsApp. Pembatalan dibantu Admin sebelum pembayaran diverifikasi.</p>
          </aside>
        </form>
      </div>
    </div>
  );
}

function CardHeader({ number, title, subtitle }: { number: string; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-3 border-b border-[#e4ebe7] pb-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#edf5f0] text-sm font-bold leading-[1] text-[#17604f]">{number}</span>
      <div className="min-w-0 pt-0.5">
        <h2 className="font-[family-name:var(--font-jakarta)] text-xl font-semibold leading-tight">{title}</h2>
        <p className="mt-1 text-xs leading-5 text-[#52675f]">{subtitle}</p>
      </div>
    </div>
  );
}

function FormField({ id, label, optional = false, error, className = "", children }: { id: string; label: string; optional?: boolean; error?: string; className?: string; children: React.ReactNode }) {
  return <div className={className}><label htmlFor={id} className="mb-2 block text-[13px] font-bold text-[#10302a]">{label}{optional && <span className="ml-1.5 font-normal text-[#52675f]">Opsional</span>}</label>{children}{error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}</div>;
}

function Summary({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4 py-1.5 text-xs"><span className="text-[#52675f]">{label}</span><b>{value}</b></div>;
}
