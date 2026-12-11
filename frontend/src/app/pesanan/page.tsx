"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { SITE } from "../../lib/config";
import { rp } from "../../lib/data";
import { normalizeOrderNumber, normalizeWhatsApp } from "../../lib/orders";
import { usePublicContent } from "../../lib/public-content";

type OrderStatus = "menunggu_konfirmasi" | "menunggu_pembayaran" | "pembayaran_diverifikasi" | "diproses" | "siap_dikirim" | "selesai" | "dibatalkan";
type FluviaOrder = {
  nomor: string; tanggal: string; customer: { nama: string; whatsapp: string; alamat: string; kota: string; provinsi: string; area: string; catatan?: string };
  items: Array<{ id: string; nama: string; qty: number; satuan: string; harga: number; keterangan: string; gambar?: string }>;
  paymentMethod: "dp" | "lunas"; total: number; dibayarSekarang: number; sisa: number; verifiedAmount: number;
  confirmationSent: boolean; whatsapp: string; status: OrderStatus;
};

export default function PesananPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#fbfbf9]" />}>
      <PesananContent />
    </Suspense>
  );
}

function PesananContent() {
  const params = useSearchParams();
  const [number, setNumber] = useState("");
  const [wa, setWa] = useState("");
  const [order, setOrder] = useState<FluviaOrder | null>(null);
  const [errors, setErrors] = useState<{ number?: string; wa?: string }>({});
  const [generalError, setGeneralError] = useState("");
  const [failures, setFailures] = useState(0);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setInterval(
      () => setCooldown((value) => Math.max(0, value - 1)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const [loading, setLoading] = useState(false);

  async function resolve(orderNumber: string, whatsapp: string) {
    const nextErrors: { number?: string; wa?: string } = {};
    if (!orderNumber.trim()) nextErrors.number = "Nomor pesanan wajib diisi";
    if (!whatsapp.trim()) nextErrors.wa = "Nomor WhatsApp wajib diisi";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return false;

        setOrder(null);
    setGeneralError("");

    const nomor = normalizeOrderNumber(orderNumber);
    const wa = normalizeWhatsApp(whatsapp);
    let found: FluviaOrder | null = null;
    setLoading(true);
    try {
      const response = await fetch("/api/v1/pesanan/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomor, wa }),
      });
      const result = await response.json().catch(() => null) as FluviaOrder | { detail?: string } | null;
      if (!response.ok) {
        if (response.status !== 404 && response.status !== 422) throw new Error("Gagal menghubungi API");
      } else {
        found = result as FluviaOrder;
      }
    } catch {
      setGeneralError("Layanan cek status belum bisa dihubungi. Coba lagi.");
      return false;
    } finally {
      setLoading(false);
    }

    if (!found) {
      const nextFailures = failures + 1;
      setFailures(nextFailures);
      if (nextFailures >= 5) setCooldown(30);
      setOrder(null);
      setGeneralError(
        "Nomor pesanan atau nomor WhatsApp tidak cocok. Periksa kembali data checkout Anda."
      );
      return false;
    }
    setFailures(0);
    setGeneralError("");
    setOrder(withDefaults(found));
    return true;
  }

  useEffect(() => {
    const deepOrder = params.get("order");
    const deepWa = params.get("wa");
    if (!deepOrder || !deepWa) return;
    const timer = window.setTimeout(() => {
      setNumber(deepOrder);
      setWa(deepWa);
      resolve(deepOrder, deepWa);
      const clean = new URL(window.location.href);
      clean.searchParams.delete("order");
      clean.searchParams.delete("wa");
      window.history.replaceState({}, "", clean.pathname + clean.search);
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!loading && cooldown === 0) resolve(number, wa);
  }

  return (
    <div className="min-h-screen bg-[#fbfbf9] font-[family-name:var(--font-dm)] text-[#10302a]">
      {/* Hero: bg #edf5f0, border bawah tipis, konten center, tinggi total sekitar 290px */}
      <section className="h-[290px] flex flex-col justify-center items-center text-center px-5 border-b border-[#dce6e1] bg-[#edf5f0]">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1d8a6e]">
          STATUS PESANAN
        </p>
        <h1 className="mx-auto mt-3 max-w-[720px] font-[family-name:var(--font-jakarta)] text-[48px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#10302a]">
          Pantau progres pesanan dengan mudah
        </h1>
        <p className="mt-3 text-[16px] text-[#52675f] max-w-[620px]">
          Masukkan nomor pesanan dan nomor WhatsApp yang digunakan saat checkout.
        </p>
      </section>

      {/* Form: card putih, lebar sekitar 900px di tengah, radius sekitar 14px, border tipis, padding sekitar 20px, jarak dari hero sekitar 48px */}
      <div className="mx-auto max-w-[900px] px-5 mt-[48px]">
        <form
          onSubmit={submit}
          className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] items-center gap-4 rounded-[14px] border border-[#dce6e1] bg-white p-[20px] shadow-sm"
        >
          <div>
            <label
              htmlFor="status-number"
              className="mb-1 block text-[11px] font-bold leading-4 text-[#10302a]"
            >
              Nomor pesanan
            </label>
            <input
              id="status-number"
              value={number}
              onChange={(event) => setNumber(event.target.value)}
              placeholder="Contoh: FLV-2606-1042"
              className="h-[32px] w-full border-0 bg-transparent p-0 text-[15px] font-semibold text-[#10302a] outline-none placeholder:text-[#9aa6a1]"
            />
            {errors.number && (
              <p className="mt-1 text-xs text-red-600">{errors.number}</p>
            )}
          </div>
          <div className="md:border-l md:border-[#dce6e1] md:pl-4">
            <label
              htmlFor="status-wa"
              className="mb-1 block text-[11px] font-bold leading-4 text-[#10302a]"
            >
              Nomor WhatsApp
            </label>
            <input
              id="status-wa"
              value={wa}
              onChange={(event) => setWa(event.target.value)}
              placeholder="Nomor saat checkout"
              className="h-[32px] w-full border-0 bg-transparent p-0 text-[15px] font-semibold text-[#10302a] outline-none placeholder:text-[#9aa6a1]"
            />
            {errors.wa && (
              <p className="mt-1 text-xs text-red-600">{errors.wa}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={loading || cooldown > 0}
            className="h-[48px] w-full md:w-[120px] rounded-[10px] bg-[#17604f] text-[14px] font-bold text-white transition-colors hover:bg-[#124c3f] disabled:cursor-not-allowed disabled:opacity-60 shrink-0"
          >
            {cooldown > 0 ? `${cooldown}s` : "Cek Status"}
          </button>
        </form>
        {generalError && (
          <p role="alert" className="mt-4 text-center text-sm text-red-600">
            {generalError}
          </p>
        )}
      </div>

      {!order ? (
        <LockedState />
      ) : (
        <OrderResult order={order} />
      )}
    </div>
  );
}

function withDefaults(order: FluviaOrder): FluviaOrder {
  return {
    ...order,
    status: normalizeStatus(order.status),
    verifiedAmount: Number(order.verifiedAmount ?? 0),
    confirmationSent: Boolean(order.confirmationSent),
    whatsapp: order.whatsapp || normalizeWhatsApp(order.customer?.whatsapp ?? ""),
  };
}

function normalizeStatus(status: string): OrderStatus {
  return [
    "menunggu_konfirmasi",
    "menunggu_pembayaran",
    "pembayaran_diverifikasi",
    "diproses",
    "siap_dikirim",
    "selesai",
    "dibatalkan",
  ].includes(status)
    ? (status as OrderStatus)
    : "menunggu_konfirmasi";
}

function LockedState() {
  return (
    <div className="mx-auto max-w-[620px] px-5 pt-[104px] pb-[170px] text-center font-[family-name:var(--font-dm)]">
      {/* Ikon shield-check abu 28px tanpa lingkaran background */}
      <svg
        viewBox="0 0 24 24"
        width="28"
        height="28"
        fill="none"
        stroke="#9aa6a1"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mx-auto"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
      {/* Judul "Detail pesanan bersifat pribadi" 20px semibold */}
      <h2 className="mt-4 font-[family-name:var(--font-jakarta)] text-[20px] font-semibold text-[#10302a]">
        Detail pesanan bersifat pribadi
      </h2>
      {/* Teks 13px abu */}
      <p className="mt-2 text-[13px] text-[#52675f]">
        Masukkan nomor pesanan dan WhatsApp yang sesuai untuk melihat status.
      </p>
      {/* Link "Belum punya pesanan? Mulai di sini" 16px bold hijau, diikuti ikon panah abu kecil */}
      <Link
        href="/produk"
        className="mt-5 inline-flex items-center gap-2 text-[16px] font-bold text-[#17604f] hover:underline"
      >
        Belum punya pesanan? Mulai di sini
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="#9aa6a1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>
    </div>
  );
}

function OrderResult({ order }: { order: FluviaOrder }) {
  const method = order.paymentMethod === "dp" ? "DP 50%" : "Lunas";
  const { publicInfo } = usePublicContent();
  const verified = Math.min(Math.max(order.verifiedAmount ?? 0, 0), order.total);
  const remaining = Math.max(order.total - verified, 0);
  const percent = order.total ? Math.round((verified / order.total) * 100) : 0;
  const statusLabels: Record<OrderStatus, string> = {
    menunggu_konfirmasi: "Menunggu Konfirmasi",
    menunggu_pembayaran: "Menunggu Pembayaran",
    pembayaran_diverifikasi: "Pembayaran Diverifikasi",
    diproses: "Diproses",
    siap_dikirim: "Siap Dikirim",
    selesai: "Selesai",
    dibatalkan: "Dibatalkan",
  };
  const statusStyle: Record<OrderStatus, string> = {
    menunggu_konfirmasi: "bg-[#fdecc8] text-[#8a5a00]",
    menunggu_pembayaran: "bg-[#fdecc8] text-[#8a5a00]",
    pembayaran_diverifikasi: "bg-[#dcefe7] text-[#17604f]",
    diproses: "bg-[#dfeaf6] text-[#315e91]",
    siap_dikirim: "bg-[#d7ede1] text-[#17604f]",
    selesai: "bg-[#17604f] text-white",
    dibatalkan: "bg-[#fee2e2] text-[#991b1b]",
  };

  const message = [
    "Halo Admin FLUVIA,",
    `Saya ingin mengonfirmasi pesanan *${order.nomor}* dengan rincian berikut:`,
    "",
    `Nama: ${order.customer.nama}`,
    "",
    `Pesanan:\n${order.items
      .map(
        (item) =>
          `- ${item.nama}: ${item.qty.toLocaleString("id-ID")} ${item.satuan}`
      )
      .join("\n")}`,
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

  function confirmPayment() {
    const waNumber = publicInfo?.whatsappNumber || SITE.waNumber;
    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const statusIndex: Record<OrderStatus, number> = {
    menunggu_konfirmasi: 0,
    menunggu_pembayaran: 1,
    pembayaran_diverifikasi: 2,
    diproses: 3,
    siap_dikirim: 4,
    selesai: 5,
    dibatalkan: -1,
  };
  const currentStep = statusIndex[order.status];
  const steps = [
    ["Pesanan Dibuat", "Pesanan tercatat"],
    ["Konfirmasi Dikirim", order.confirmationSent ? "Terkirim" : "Belum dikirim"],
    ["Pembayaran Diverifikasi", "Pembayaran"],
    ["Diproses", "Pesanan"],
    ["Siap Dikirim", "Pengiriman"],
    ["Selesai", "Pesanan selesai"],
  ];

  return (
    <div className="mx-auto max-w-[720px] px-5 pt-10 pb-20">
      <article className="overflow-hidden rounded-[16px] border border-[#dce6e1] bg-white shadow-sm">
        <header className="grid gap-2 border-b border-[#dce6e1] bg-[#edf5f0] px-5 py-3 sm:grid-cols-3 sm:items-center">
          <div>
            <p className="text-[10px] font-bold tracking-[0.12em] text-[#52675f] uppercase">
              NOMOR PESANAN
            </p>
            <b className="mt-0.5 block text-[15px] font-bold text-[#10302a]">
              {order.nomor}
            </b>
          </div>
          <div className="sm:text-center">
            <p className="text-[10px] font-bold tracking-[0.12em] text-[#52675f] uppercase">
              TANGGAL
            </p>
            <b className="mt-0.5 block text-[14px] font-semibold text-[#10302a]">
              {new Date(order.tanggal).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </b>
          </div>
          <div className="sm:text-right">
            <span
              className={`inline-block rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle[order.status]}`}
            >
              {statusLabels[order.status]}
            </span>
          </div>
        </header>

        <div className="divide-y divide-[#e3ebe6] px-5">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3.5 py-3">
              {item.gambar ? (
                <Image
                  src={item.gambar}
                  alt=""
                  width={52}
                  height={46}
                  className="h-[46px] w-[52px] shrink-0 rounded-[8px] object-cover"
                />
              ) : (
                <div className="h-[46px] w-[52px] shrink-0 rounded-[8px] bg-[#dcebe4]" />
              )}
              <div className="min-w-0 flex-1">
                <b className="text-[14px] font-semibold text-[#10302a]">
                  {item.nama}
                </b>
                <p className="mt-0.5 text-xs text-[#52675f]">
                  {item.keterangan} • {item.qty.toLocaleString("id-ID")}{" "}
                  {item.satuan}
                </p>
              </div>
              <b className="text-[14px] font-bold text-[#10302a]">
                {rp(item.harga * item.qty)}
              </b>
            </div>
          ))}
        </div>

        <div className="px-5 pb-4 pt-1">
          <section className="rounded-[12px] border border-[#dce6e1] bg-[#edf5f0]/60 p-4">
            <div className="grid grid-cols-2 gap-y-3 md:grid-cols-4">
              <Metric
                label="Status Pembayaran"
                value={
                  verified === 0
                    ? "Belum Dikonfirmasi"
                    : remaining === 0
                    ? "Lunas"
                    : "Sebagian Terverifikasi"
                }
                accent
              />
              <Metric label="Total Pesanan" value={rp(order.total)} />
              <Metric label="Telah Diverifikasi" value={rp(verified)} />
              <Metric label="Sisa Pembayaran" value={rp(remaining)} />
            </div>
            <div className="mt-3.5 border-t border-[#dce6e1] pt-3">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#10302a]">Progress Pembayaran</span>
                <span className="text-[#17604f]">{percent}% terverifikasi</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#dce6e1]">
                <div
                  className="h-full rounded-full bg-[#17604f] transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
              {verified === 0 && (
                <p className="mt-2 text-[11px] text-[#52675f]">
                  Konfirmasikan pembayaran melalui WhatsApp untuk melanjutkan.
                </p>
              )}
            </div>
          </section>
        </div>

        <section className="border-t border-[#dce6e1] px-5 py-5">
          <div className="relative flex flex-col gap-5 md:flex-row md:justify-between md:gap-0">
            <div
              className="absolute left-[8%] right-[8%] top-4 hidden h-[2px] bg-[#dce6e1] md:block"
              aria-hidden="true"
            >
              <div
                className="h-full bg-[#17604f] transition-all duration-300"
                style={{ width: `${(Math.max(0, currentStep) / 5) * 100}%` }}
              />
            </div>
            {steps.map((step, index) => {
              const completed =
                order.status === "dibatalkan"
                  ? index === 0
                  : index === 0 ||
                    (index === 1 && order.confirmationSent) ||
                    (index > 1 && index <= currentStep);
              const active =
                order.status !== "dibatalkan" &&
                !completed &&
                index === Math.max(1, currentStep + 1);
              return (
                <div
                  key={step[0]}
                  className="relative z-10 flex items-center gap-3 md:w-1/6 md:flex-col md:text-center"
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      completed
                        ? "bg-[#17604f] text-white"
                        : active
                        ? "bg-[#17604f] text-white"
                        : "bg-[#edf1ef] text-[#52675f]"
                    }`}
                    aria-hidden="true"
                  >
                    {completed ? "✓" : index + 1}
                  </span>
                  <div>
                    <b className="block text-[11px] font-bold leading-4 text-[#10302a]">
                      {step[0]}
                    </b>
                    <span className="mt-0.5 block text-[10px] text-[#52675f]">
                      {step[1]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {order.status === "dibatalkan" && <p className="mx-5 mb-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">Pesanan ini telah dibatalkan. Hubungi Admin jika memerlukan penjelasan.</p>}
        {remaining > 0 && order.status !== "dibatalkan" && (
          <div className="px-5 pb-5">
            <button
              onClick={confirmPayment}
              className="flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#17604f] bg-white text-xs font-bold text-[#17604f] transition-colors hover:bg-[#edf5f0]"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 11.19 18.85a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6.27 6.27l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92z" />
              </svg>
              Konfirmasi Pembayaran via WhatsApp
            </button>
          </div>
        )}
      </article>

    </div>
  );
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="px-2 text-center">
      <p className="text-[10px] font-medium text-[#52675f]">{label}</p>
      <b
        className={`mt-1 block text-sm font-bold ${
          accent ? "text-[#17604f]" : "text-[#10302a]"
        }`}
      >
        {value}
      </b>
    </div>
  );
}
