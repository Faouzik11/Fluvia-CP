"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";
import { usePublicProducts } from "../../lib/products";

type Month = { month: string; orders: number; bibit: number; sales: number };
type Year = { year: string; bibit: number; sales: number };
type Report = { period: { from: string; to: string }; months: Month[]; years: Year[]; statuses: Record<string, number>; categories: Record<string, number>; ratings: Record<string, number>; reviewCount: number; averageRating: number | null; reviews: { name: string; comment: string; rating: number }[] };
const fmt = (n: number) => n.toLocaleString("id-ID");
const money = (n: number) => `Rp${fmt(n)}`;
const monthLabel = (key: string) => new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit" }).format(new Date(`${key}-01T12:00:00`));

function exampleReport(endMonth: string): Report {
  const [endYear, endNumber] = endMonth.split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(endYear, endNumber - 12 + index, 1));
    const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const bibit = [20000, 40000, 20000, 60000, 40000, 80000, 60000, 100000, 80000, 120000, 100000, 140000][index];
    return { month, orders: [2, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6, 8][index], bibit, sales: bibit * 90 + [750000, 0, 700000, 1500000][index % 4] };
  });
  const yearly = new Map<string, Year>();
  for (const row of months) {
    const year = row.month.slice(0, 4);
    const current = yearly.get(year) ?? { year, bibit: 0, sales: 0 };
    current.bibit += row.bibit;
    current.sales += row.sales;
    yearly.set(year, current);
  }
  const previousYear = String(endYear - 1);
  if (!yearly.has(previousYear)) yearly.set(previousYear, { year: previousYear, bibit: 360000, sales: 35100000 });
  return { period: { from: months[0].month, to: months[11].month }, months, years: [...yearly.values()].sort((a, b) => a.year.localeCompare(b.year)),
    statuses: { diproses: 8, siap_dikirim: 5, selesai: 17 },
    categories: { bibit: 74200000, pakan: 10500000, vitamin: 3600000, "obat ikan": 2100000 },
    ratings: { "1": 1, "2": 1, "3": 3, "4": 8, "5": 22 }, reviewCount: 35, averageRating: 4.4,
    reviews: [
      { name: "Pelanggan contoh A", comment: "Informasi stok membantu saya merencanakan pesanan bibit.", rating: 5 },
      { name: "Pelanggan contoh B", comment: "Proses konfirmasi pesanan mudah dipahami.", rating: 4 },
    ] };
}

function Panel({ eyebrow, title, description, children, className = "" }: { eyebrow: string; title: string; description: string; children: React.ReactNode; className?: string }) {
  return <section className={`self-start rounded-[22px] border border-[#dfeae4] bg-white p-5 shadow-sm ${className}`}><p className="text-[11px] font-bold tracking-[.15em] text-[#168469]">{eyebrow}</p><h2 className="mt-1 text-xl font-semibold">{title}</h2><p className="mt-1 text-sm text-[#60756a]">{description}</p>{children}</section>;
}
function Empty({ children = "Belum ada data transaksi pada periode ini." }: { children?: React.ReactNode }) { return <div className="mt-5 rounded-xl bg-[#f3f8f5] px-4 py-6 text-center text-sm text-[#60756a]">{children}</div>; }
function Bars({ rows, value, format, color = "bg-[#238a6f]" }: { rows: { label: string; value: number }[]; value: string; format: (n: number) => string; color?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return <div className="mt-4 flex h-44 items-end gap-1 overflow-x-auto border-b border-[#dceae2] pb-2 sm:gap-2" role="img" aria-label={value}>{rows.map((row, index) => <div key={`${row.label}-${index}`} tabIndex={0} title={`${row.label}: ${format(row.value)}`} className="group flex h-full min-w-7 flex-1 flex-col items-center justify-end gap-1 outline-none"><span className="pointer-events-none rounded bg-[#103d34] px-1.5 py-1 text-[10px] text-white opacity-0 group-hover:opacity-100 group-focus:opacity-100">{format(row.value)}</span><div className={`w-full max-w-12 rounded-t-md ${color}`} style={{ height: `${Math.max(row.value ? 7 : 2, row.value / max * 140)}px` }} /><span className="whitespace-nowrap text-[9px] text-[#60756a]">{row.label}</span></div>)}</div>;
}
function LineChart({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const points = rows.map((row, i) => `${(i / Math.max(1, rows.length - 1)) * 100},${95 - row.value / max * 85}`).join(" ");
  return <div className="mt-5"><svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-36 w-full overflow-visible" role="img" aria-label="Grafik garis tren nilai penjualan bulanan"><path d="M0 95 H100" stroke="#dceae2" strokeWidth=".6" /><polyline fill="none" stroke="#168469" strokeWidth="2" vectorEffect="non-scaling-stroke" points={points} />{rows.map((row, i) => <circle key={row.label} cx={i / Math.max(1, rows.length - 1) * 100} cy={95 - row.value / max * 85} r="1.2" fill="#168469"><title>{`${row.label}: ${money(row.value)}`}</title></circle>)}</svg><div className="mt-2 flex justify-between text-xs text-[#60756a]"><span>{rows[0]?.label}</span><span>{rows.at(-1)?.label}</span></div></div>;
}
function Donut({ items, center, format = fmt }: { items: { label: string; value: number; color: string }[]; center: string; format?: (n: number) => string }) {
  const sum = items.reduce((a, b) => a + b.value, 0);
  let cursor = 0;
  const segments = items.map((item) => { const start = cursor; cursor += item.value / Math.max(1, sum) * 100; return `${item.color} ${start}% ${cursor}%`; });
  return <div className="mt-5 flex flex-wrap items-center gap-6"><div className="grid h-36 w-36 shrink-0 place-items-center rounded-full" style={{ background: sum ? `conic-gradient(${segments.join(",")})` : "#e6eee8" }}><div className="grid h-24 w-24 place-items-center rounded-full bg-white text-center text-sm font-bold">{center}</div></div><ul className="min-w-0 flex-1 space-y-2 text-sm">{items.map((item) => <li key={item.label} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm" style={{ background: item.color }} />{item.label}</span><strong>{format(item.value)} · {sum ? Math.round(item.value / sum * 100) : 0}%</strong></li>)}</ul></div>;
}

export default function PusatPelangganPage() {
  const { products, loading: stockLoading } = usePublicProducts();
  const [report, setReport] = useState<Report | null>(null);
  const [failed, setFailed] = useState(false);
  const [range, setRange] = useState<3 | 6 | 12>(6);
  useEffect(() => { const controller = new AbortController(); apiRequest<Report>("/api/v1/informasi-pelanggan", { signal: controller.signal }).then(setReport).catch(() => { if (!controller.signal.aborted) setFailed(true); }); return () => controller.abort(); }, []);
  const isDemo = !report || (!report.months.some((month) => month.bibit > 0 || month.sales > 0) && report.reviewCount === 0);
  const display = isDemo ? exampleReport(report?.period.to ?? "2026-12") : report;
  const months = display?.months.slice(-range) ?? [];
  const hasSales = months.some((m) => m.sales > 0 || m.bibit > 0);
  const hasOrders = months.some((m) => m.orders > 0);
  const bibit = products.find((p) => p.kategori.toLowerCase() === "bibit");
  const displayedStock = bibit?.stok ?? 0;
  const current = months.at(-1)?.sales ?? 0;
  const previous = months.at(-2)?.sales ?? 0;
  const change = previous ? Math.round((current - previous) / previous * 100) : null;
  const statusItems = [{ label: "Diproses", value: display?.statuses.diproses ?? 0, color: "#168469" }, { label: "Siap dikirim", value: display?.statuses.siap_dikirim ?? 0, color: "#69ad91" }, { label: "Selesai", value: display?.statuses.selesai ?? 0, color: "#b9d9c6" }];
  const categoryItems = [{ label: "Bibit ikan", key: "bibit", color: "#168469" }, { label: "Pakan pelet", key: "pakan", color: "#5ca98a" }, { label: "Vitamin", key: "vitamin", color: "#98c8a9" }, { label: "Obat", key: "obat ikan", color: "#d3e5c8" }].map((item) => ({ label: item.label, value: Object.entries(display?.categories ?? {}).filter(([key]) => key.toLowerCase() === item.key).reduce((sum, [, value]) => sum + value, 0), color: item.color }));
  return <div className="min-h-screen bg-[#f3f8f4] text-[#10302a]">
    <header className="border-b border-[#dceae2] bg-[#e9f3ed] px-5 py-8 md:py-11">
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-3xl">
          <p className="text-[11px] font-bold tracking-[.18em] text-[#168469]">FLUVIA × BAROKAH FARM</p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight md:text-[44px]">Pusat Informasi Pelanggan</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#52675f] md:text-base">Pantau pesanan, penjualan, stok bibit, dan ulasan dalam satu tampilan. Gunakan data contoh untuk melihat simulasi dashboard.</p>
        </div>
        <div className="mt-6 grid gap-3 rounded-2xl border border-[#cfe2d5] bg-white/80 p-4 shadow-sm md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[#60756a]">Periode informasi</p>
            <p className="mt-1 text-sm font-semibold text-[#10302a]">{display ? `${monthLabel(display.period.from)} – ${monthLabel(display.period.to)}` : "Memuat periode…"}</p>
          </div>
          <label className="block text-xs font-semibold text-[#52675f]">Rentang grafik
            <select aria-label="Periode grafik" value={range} onChange={(event) => setRange(Number(event.target.value) as 3 | 6 | 12)} className="mt-1 block h-10 w-full rounded-xl border border-[#b7d5c4] bg-white px-3 text-sm font-semibold text-[#10302a] md:w-36">
              <option value={3}>3 bulan</option><option value={6}>6 bulan</option><option value={12}>12 bulan</option>
            </select>
          </label>
        </div>
        {failed && <p role="alert" className="mt-3 text-sm text-red-700">Data sistem belum dapat dimuat. Grafik simulasi tetap bisa dilihat.</p>}
      </div>
    </header>
    <div className="mx-auto max-w-[1200px] space-y-3 px-5 py-6 md:py-8">
      {isDemo && <p role="status" className="rounded-xl border border-[#c9a850] bg-[#fff7dd] px-4 py-2 text-xs text-[#684c13]"><strong>Simulasi tampilan.</strong> Isi grafik, rating, dan komentar adalah data contoh sampai riwayat sistem tersedia. Stok bibit berasal dari katalog.</p>}
      <p className="text-sm font-semibold text-[#52675f]">Pencapaian usaha sejak berdiri · angka historis yang diberikan mitra</p><div className="grid gap-3 sm:grid-cols-3">{[["Total pesanan", "1.250+", "pesanan sepanjang usaha", "▣"], ["Bibit terjual", "125.000+", "ekor sepanjang usaha", "◈"], ["Pelanggan terlayani", "380+", "pelanggan sepanjang usaha", "◎"]].map(([title, value, note, icon]) => <div key={title} className="rounded-[20px] border border-[#dfeae4] bg-white p-5 shadow-sm"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8f4ec] text-xl text-[#168469]">{icon}</span><span className="text-sm text-[#60756a]">{title}</span></div><p className="mt-3 text-3xl font-bold">{value}</p><p className="text-xs text-[#60756a]">{note}</p></div>)}</div>
      <Panel eyebrow="PENJUALAN · BIBIT" title="Jumlah bibit terjual per bulan" description="Ekor bibit pada pesanan selesai dalam periode terpilih.">{hasSales ? <Bars rows={months.map((m) => ({ label: monthLabel(m.month), value: m.bibit }))} value="Bibit terjual bulanan" format={fmt} /> : <Empty />}</Panel>
      <div className="grid items-start gap-3 lg:grid-cols-2"><Panel eyebrow="PENJUALAN · TREN" title="Tren penjualan bulanan" description="Nilai produk pada pesanan selesai; arahkan ke titik untuk melihat angka.">{hasSales ? <LineChart rows={months.map((m) => ({ label: monthLabel(m.month), value: m.sales }))} /> : <Empty />}</Panel><Panel eyebrow="PENJUALAN · TAHUNAN" title="Perbandingan antar tahun" description="Jumlah bibit terjual per tahun dari transaksi Fluvia.">{display?.years.length ? <Bars rows={display.years.map((y) => ({ label: y.year, value: y.bibit }))} value="Bibit terjual tahunan" format={fmt} /> : <Empty>Belum ada pesanan selesai untuk dibandingkan antar tahun.</Empty>}</Panel></div>
      <Panel eyebrow="PENJUALAN · PERIODE" title="Bulan ini dibanding bulan lalu" description="Perbandingan nilai penjualan produk dari pesanan selesai."><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-[#edf5f0] p-4"><p className="text-xs text-[#60756a]">Bulan berjalan</p><strong className="mt-1 block text-xl">{money(current)}</strong></div><div className="rounded-xl bg-[#edf5f0] p-4"><p className="text-xs text-[#60756a]">Bulan sebelumnya</p><strong className="mt-1 block text-xl">{money(previous)}</strong></div><div className="rounded-xl bg-[#edf5f0] p-4"><p className="text-xs text-[#60756a]">Perubahan</p><strong className="mt-1 block text-xl">{change === null ? "Belum dapat dihitung" : `${change > 0 ? "+" : ""}${change}%`}</strong></div></div></Panel>
      <div className="grid items-start gap-3 lg:grid-cols-2"><Panel eyebrow="PESANAN · STATUS" title="Tahap pesanan saat ini" description="Distribusi pesanan yang tercatat; status sistem tidak memisahkan tahap diantar.">{statusItems.some((item) => item.value) ? <Donut items={statusItems} center="Pesanan" /> : <Empty>Belum ada pesanan pada tiga tahap ini.</Empty>}</Panel><Panel eyebrow="PESANAN · JUMLAH" title="Pesanan per bulan" description="Jumlah pesanan baru yang tercatat setiap bulan.">{hasOrders ? <Bars rows={months.map((m) => ({ label: monthLabel(m.month), value: m.orders }))} value="Jumlah pesanan bulanan" format={fmt} color="bg-[#64a98c]" /> : <Empty />}</Panel></div>
      <div className="grid items-start gap-3 lg:grid-cols-2"><Panel eyebrow="PRODUK · STOK" title="Ketersediaan bibit patin" description="Satu jenis bibit ukuran 3/5 inci; stok mengikuti katalog saat ini."><p className="mt-5 text-4xl font-bold">{stockLoading ? "—" : fmt(displayedStock)} <span className="text-base font-normal text-[#60756a]">ekor</span></p><div className="mt-4 h-3 overflow-hidden rounded-full bg-[#e1eee6]"><div className={`h-full rounded-full ${displayedStock ? "bg-[#168469]" : "bg-[#b8c9be]"}`} style={{ width: displayedStock ? "100%" : "0%" }} /></div><p className="mt-2 text-sm font-semibold text-[#17604f]">{stockLoading ? "Memuat stok…" : displayedStock ? `Tersedia · minimum pesan ${fmt(bibit?.minimum ?? 20000)} ekor` : "Stok belum tersedia"}</p><Link href={bibit ? `/produk/${bibit.id}` : "/produk"} className="mt-4 inline-block text-sm font-bold text-[#17604f] underline">Lihat detail bibit →</Link></Panel><Panel eyebrow="PRODUK · KOMPOSISI" title="Komposisi penjualan produk" description="Perbandingan nilai produk pada pesanan selesai, menurut kategori.">{categoryItems.some((item) => item.value) ? <Donut items={categoryItems} center="Nilai jual" format={money} /> : <Empty>Belum ada penjualan produk selesai untuk dibandingkan.</Empty>}</Panel></div>
      <div className="grid items-start gap-3 lg:grid-cols-2"><Panel eyebrow="PELANGGAN · RATING" title="Penilaian pembeli" description="Hanya ulasan yang disetujui untuk tampil secara publik."><div className="mt-5 flex items-end gap-4"><strong className="text-4xl">{display?.averageRating?.toFixed(1) ?? "—"}</strong><span className="pb-1 text-sm text-[#60756a]">dari 5 · {fmt(display?.reviewCount ?? 0)} ulasan</span></div>{display?.reviewCount ? <div className="mt-5 space-y-2">{[5, 4, 3, 2, 1].map((star) => { const count = display.ratings[String(star)] ?? 0; return <div key={star} className="grid grid-cols-[2rem_1fr_2rem] items-center gap-3 text-sm"><span>{star} ★</span><div className="h-3 overflow-hidden rounded-full bg-[#e8f1eb]"><div className="h-full rounded-full bg-[#73b99a]" style={{ width: `${count / display.reviewCount * 100}%` }} /></div><span>{count}</span></div>; })}</div> : <Empty>Belum ada ulasan publik.</Empty>}</Panel><Panel eyebrow="PELANGGAN · CERITA" title="Feedback pembeli" description="Komentar yang mendapat persetujuan tayang.">{display?.reviews.length ? <div className="mt-5 space-y-3">{display.reviews.map((item, index) => <blockquote key={`${item.name}-${index}`} className="rounded-xl bg-[#f2f8f4] p-4"><p className="text-sm">“{item.comment}”</p><footer className="mt-2 text-xs font-bold text-[#17604f]">{item.name} · {"★".repeat(item.rating)}</footer></blockquote>)}</div> : <Empty>Belum ada feedback yang dipublikasikan.</Empty>}<Link href="/feedback" className="mt-4 inline-block text-sm font-bold text-[#17604f] underline">Lihat halaman feedback →</Link></Panel></div>
    </div>
  </div>;
}







