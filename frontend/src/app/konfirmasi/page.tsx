"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { SITE } from "../../lib/config";
import { rp } from "../../lib/data";
import { usePublicContent } from "../../lib/public-content";

type ConfirmationOrder = {
  nomor: string;
  tanggal: string;
  customer: { nama: string; whatsapp: string; alamat: string; kota: string; provinsi: string; area: string; catatan?: string };
  items: Array<{ id: string; nama: string; kategori: string; harga: number; qty: number; satuan: string; keterangan: string; gambar?: string }>;
  paymentMethod: "dp" | "lunas";
  total: number;
  dibayarSekarang: number;
  sisa: number;
  whatsapp: string;
};

export default function KonfirmasiPage() {
  return <Suspense fallback={<div className="min-h-[60vh]" />}><KonfirmasiContent /></Suspense>;
}

function KonfirmasiContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { publicInfo } = usePublicContent();
  const [order, setOrder] = useState<ConfirmationOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const number = searchParams.get("order");
    if (!number) {
      router.replace("/produk");
      return;
    }
    let active = true;
    const controller = new AbortController();
    async function loadOrder() {
      const receipt = sessionStorage.getItem("fluvia-checkout-receipt");
      let checkout: { nomor?: string; whatsapp?: string } | null = null;
      try { checkout = receipt ? JSON.parse(receipt) : null; } catch { checkout = null; }
      if (!checkout?.whatsapp || checkout.nomor !== number) {
        throw new Error("Data checkout sementara tidak ditemukan. Gunakan halaman status pesanan dengan nomor pesanan dan WhatsApp.");
      }
      const response = await fetch("/api/v1/pesanan/status", {
        method: "POST", signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomor: number, wa: checkout.whatsapp }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.detail ?? "Detail pesanan gagal dimuat.");
      return result as ConfirmationOrder;
    }
    loadOrder().then((result) => { if (active) setOrder(result); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Detail pesanan gagal dimuat."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [router, searchParams]);

  if (loading) return <div className="min-h-[60vh] bg-[#fbfbf9] px-5 py-20 text-center text-[#52675f]">Memuat detail pesanan…</div>;
  if (error || !order) return <div className="min-h-[60vh] bg-[#fbfbf9] px-5 py-20 text-center text-[#10302a]"><h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-bold">Pesanan tersimpan</h1><p role="alert" className="mx-auto mt-3 max-w-xl text-sm text-[#52675f]">{error || "Detail pesanan belum tersedia."}</p><Link href="/pesanan" className="mt-6 inline-flex rounded-xl bg-[#17604f] px-6 py-3 font-semibold text-white">Cek status pesanan</Link></div>;

  const method = order.paymentMethod === "dp" ? "DP 50%" : "Lunas";
  const lines = order.items.map((item) => `- ${item.nama}: ${item.qty.toLocaleString("id-ID")} ${item.satuan}`).join("\n");
  const message = [
    "Halo Admin FLUVIA,",
    `Saya ingin mengonfirmasi pesanan *${order.nomor}* dengan rincian berikut:`,
    "",
    `Nama: ${order.customer.nama}`,
    "",
    `Pesanan:\n${lines}`,
    "",
    `Total pesanan: *${rp(order.total)}*`,
    `Metode pembayaran: ${method}`,
    `Dibayar sekarang: *${rp(order.dibayarSekarang)}*`,
    `Sisa pembayaran: *${rp(order.sisa)}*`,
    "",
    `Alamat pengiriman: ${order.customer.alamat}, ${order.customer.kota}, ${order.customer.provinsi} (${order.customer.area})`,
    `Catatan: ${order.customer.catatan || "-"}`,
    "",
    "Mohon bantuan untuk mengecek dan mengonfirmasi pesanan serta jadwal pengirimannya. Terima kasih.",
  ].join("\n");
  const whatsappUrl = `https://wa.me/${publicInfo?.whatsappNumber || SITE.waNumber}?text=${encodeURIComponent(message)}`;

  return (
    <div className="min-h-screen bg-[#fbfbf9] pb-16 font-[family-name:var(--font-dm)] text-[#10302a]">
      <div className="mx-auto max-w-[700px] px-5 pt-10 text-center">
        <ol className="mx-auto flex w-full items-center justify-center whitespace-nowrap">
          {["Data Pelanggan", "Metode Pembayaran", "Konfirmasi"].map((label, index) => (
            <li key={label} className="flex items-center text-[10px] font-bold text-[#17604f] sm:text-xs">
              {index > 0 && <span className="mx-1 h-px w-2 bg-[#cfe3da] sm:mx-3 sm:w-14" />}
              <span className="mr-1 grid h-6 w-6 place-items-center rounded-full bg-[#17604f] text-xs text-white sm:mr-2 sm:h-7 sm:w-7">{index < 2 ? "✓" : "3"}</span>
              <span>{label}</span>
            </li>
          ))}
        </ol>
        <div className="mx-auto mt-14 flex h-[88px] w-[88px] items-center justify-center rounded-full bg-[#edf5f0]">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#17604f] text-[30px] leading-none text-white">
            <span aria-hidden="true" className="block -translate-y-px">✓</span>
          </div>
        </div>
        <p className="mt-4 text-[10px] font-bold tracking-[0.18em] text-[#17604f]">PESANAN BERHASIL DIBUAT</p>
        <h1 className="mx-auto mt-3 max-w-[610px] font-[family-name:var(--font-jakarta)] text-[40px] font-bold leading-[1.18]">Selangkah lagi, konfirmasikan pembayaran Anda.</h1>
        <p className="mx-auto mt-3 max-w-[600px] text-sm leading-6 text-[#52675f]">Pesanan sudah dibuat. Kirim ringkasannya melalui WhatsApp untuk melanjutkan konfirmasi pembayaran dan pengiriman.</p>

        <section className="mt-8 overflow-hidden rounded-2xl border border-[#dce6e1] bg-white text-left">
          <div className="flex justify-between border-b border-[#e3ebe6] bg-[#edf5f0] px-6 py-4 text-xs">
            <div><p className="text-[10px] text-[#52675f]">Nomor pesanan</p><b>{order.nomor}</b></div>
            <div className="text-right"><p className="text-[10px] text-[#52675f]">Tanggal pesanan</p><b>{new Date(order.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</b></div>
          </div>
          <div className="divide-y divide-[#e3ebe6] px-6">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 py-4">
                {item.gambar ? <Image src={item.gambar} alt="" width={52} height={46} unoptimized={item.gambar.startsWith("data:")} className="h-[46px] w-[52px] shrink-0 rounded-lg object-cover" /> : <div className="h-[46px] w-[52px] shrink-0 rounded-lg bg-gradient-to-br from-[#dcece4] to-[#bfd8cd]" />}
                <div className="min-w-0 flex-1"><b className="text-sm">{item.nama}</b><p className="mt-1 text-xs text-[#52675f]">{item.keterangan} • {item.qty.toLocaleString("id-ID")} {item.satuan}</p></div>
                <b className="shrink-0 text-sm">{rp(item.harga * item.qty)}</b>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 border-t border-[#e3ebe6]">
            <SummaryConfirmation label="Total Pesanan" value={rp(order.total)} />
            <SummaryConfirmation label="Metode Pembayaran" value={method} />
            <div className="bg-[#17604f] p-4 text-white"><p className="text-[11px] text-white/75">Dibayar Sekarang</p><b className="mt-1 block text-xl">{rp(order.dibayarSekarang)}</b></div>
            <SummaryConfirmation label="Sisa Pembayaran" value={rp(order.sisa)} />
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[#dce6e1] bg-white p-5 text-left">
          <h2 className="font-semibold">Langkah selanjutnya</h2>
          <ol className="mt-4 space-y-3 text-sm text-[#52675f]">
            <li className="flex items-center gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#edf5f0] text-xs font-bold leading-none text-[#17604f]">1</span>Tekan tombol konfirmasi WhatsApp di bawah.</li>
            <li className="flex items-center gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#edf5f0] text-xs font-bold leading-none text-[#17604f]">2</span>Tim mengirimkan informasi pembayaran.</li>
            <li className="flex items-center gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#edf5f0] text-xs font-bold leading-none text-[#17604f]">3</span>Pesanan diproses setelah pembayaran dikonfirmasi.</li>
          </ol>
        </section>
        <a href={whatsappUrl} target="_blank" rel="noreferrer" className="mt-5 flex h-[52px] items-center justify-center gap-2 rounded-[10px] bg-[#17604f] px-5 font-bold text-white">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.2 12.8 19.79 19.79 0 0 1 1.12 4.18 2 2 0 0 1 3.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L7 9.73a16 16 0 0 0 7.27 7.27l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92z"/></svg>
          Konfirmasi melalui WhatsApp
        </a>
        <Link href={`/pesanan?order=${encodeURIComponent(order.nomor)}&wa=${encodeURIComponent(order.whatsapp || order.customer.whatsapp)}`} className="mt-6 inline-block text-base font-bold text-[#17604f]">Lihat status pesanan →</Link>
      </div>
    </div>
  );
}

function SummaryConfirmation({ label, value }: { label: string; value: string }) {
  return <div className="border-r border-t border-[#e3ebe6] p-4"><p className="text-[11px] text-[#52675f]">{label}</p><b className="mt-1 block text-xl">{value}</b></div>;
}
