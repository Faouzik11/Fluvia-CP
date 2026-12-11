"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../lib/api";
import { useNotifications } from "../NotificationProvider";
import styles from "./SalesReport.module.css";

const periods = ["Hari Ini", "7 Hari Terakhir", "Bulan Ini", "Tahun Ini", "Rentang Tanggal"] as const;
const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const shortMonths = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const categoryOptions = [
  { value: "bibit", label: "Bibit Ikan" },
  { value: "pakan", label: "Pakan" },
  { value: "vitamin", label: "Vitamin" },
  { value: "obat", label: "Obat Ikan" },
];
const statusOptions = [
  { value: "menunggu_konfirmasi", label: "Menunggu Konfirmasi" },
  { value: "menunggu_pembayaran", label: "Menunggu Pembayaran" },
  { value: "pembayaran_diverifikasi", label: "Pembayaran Diverifikasi" },
  { value: "diproses", label: "Diproses" },
  { value: "siap_dikirim", label: "Siap Dikirim" },
  { value: "selesai", label: "Selesai" },
  { value: "dibatalkan", label: "Dibatalkan" },
];
type Period = (typeof periods)[number];
type ReportType = "Tahunan" | "Bulanan" | "Transaksi";
type OrderItem = { nama: string; kategori: string; qty: number; harga: number; satuan?: string };
type Order = {
  nomor: string;
  customer: { nama: string };
  items: OrderItem[];
  tanggal: string;
  total: number;
  verifiedAmount: number;
  status: string;
};

function Icon({ name }: { name: "eye" | "download" | "search" }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === "eye" && <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>}
    {name === "download" && <path d="M12 3v12m-5-5 5 5 5-5M5 21h14" />}
    {name === "search" && <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>}
  </svg>;
}

function rupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

function downloadCsv(orders: Order[]) {
  const rows = [
    ["ID Pesanan", "Tanggal", "Pelanggan", "Produk", "Kategori", "Kuantitas", "Status", "Total", "Pembayaran Terverifikasi"],
    ...orders.map((order) => [
      order.nomor,
      new Date(order.tanggal).toLocaleString("id-ID"),
      order.customer.nama,
      order.items.map((item) => item.nama).join("; "),
      [...new Set(order.items.map((item) => item.kategori))].join("; "),
      String(order.items.reduce((sum, item) => sum + item.qty, 0)),
      statusOptions.find((option) => option.value === order.status)?.label ?? order.status,
      String(order.total),
      String(order.verifiedAmount ?? 0),
    ]),
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "laporan-penjualan-fluvia.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function SalesReport() {
  const [reportType, setReportType] = useState<ReportType>("Tahunan");
  const [period, setPeriod] = useState<Period>("Bulan Ini");
  const [year, setYear] = useState("2026");
  const [month, setMonth] = useState(months[new Date().getMonth()]);
  const [category, setCategory] = useState("Semua");
  const [orderStatus, setOrderStatus] = useState("Semua");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { notify } = useNotifications();
  const [showPreview, setShowPreview] = useState(false);
  const [zoom, setZoom] = useState(0.82);

  useEffect(() => {
    let active = true;
    apiRequest<Order[]>("/api/v1/admin/pesanan")
      .then((data) => { if (active) setOrders(data); })
      .catch((reason: unknown) => {
        if (!active) return;
        const message = reason instanceof Error ? reason.message : "Laporan pesanan gagal dimuat.";
        setError(message);
        notify(message, "error");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [notify]);

  const validDates = reportType !== "Transaksi" || period !== "Rentang Tanggal" || Boolean(startDate && endDate && startDate <= endDate);
  const filteredOrders = useMemo(() => {
    if (!validDates) return [];
    const now = new Date();
    const today = dateKey(now);
    let from = "0000-01-01";
    let through = "9999-12-31";
    if (reportType === "Transaksi") {
      if (period === "Hari Ini") from = through = today;
      if (period === "7 Hari Terakhir") {
        const first = new Date(now);
        first.setDate(first.getDate() - 6);
        from = dateKey(first);
        through = today;
      }
      if (period === "Bulan Ini") {
        from = dateKey(new Date(now.getFullYear(), now.getMonth(), 1));
        through = today;
      }
      if (period === "Tahun Ini") {
        from = `${now.getFullYear()}-01-01`;
        through = today;
      }
      if (period === "Rentang Tanggal") {
        from = startDate;
        through = endDate;
      }
    }
    const query = search.trim().toLocaleLowerCase("id");
    return orders.filter((order) => {
      const date = new Date(order.tanggal);
      const key = dateKey(date);
      if (key < from || key > through) return false;
      if (reportType !== "Transaksi" && date.getFullYear() !== Number(year)) return false;
      if (reportType === "Bulanan" && date.getMonth() !== months.indexOf(month)) return false;
      if (category !== "Semua" && !order.items.some((item) => item.kategori.toLocaleLowerCase("id") === category)) return false;
      if (orderStatus !== "Semua" && order.status !== orderStatus) return false;
      if (query && ![order.nomor, order.customer.nama, ...order.items.map((item) => item.nama)].join(" ").toLocaleLowerCase("id").includes(query)) return false;
      return true;
    });
  }, [orders, period, startDate, endDate, reportType, year, month, category, orderStatus, search, validDates]);

  const successfulOrders = filteredOrders.filter((order) => order.status !== "dibatalkan");
  const totalSales = successfulOrders.reduce((sum, order) => sum + order.total, 0);
  const soldUnits = successfulOrders.reduce((sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.qty, 0), 0);
  const activeCategories = new Set(successfulOrders.flatMap((order) => order.items.map((item) => item.kategori))).size;
  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const pageOrders = filteredOrders.slice((page - 1) * pageSize, page * pageSize);
  const monthTotals = shortMonths.map((label, index) => ({
    label,
    total: successfulOrders.filter((order) => new Date(order.tanggal).getMonth() === index).reduce((sum, order) => sum + order.total, 0),
  }));
  const maxMonth = Math.max(1, ...monthTotals.map((item) => item.total));
  const categoryTotals = categoryOptions.map((option) => ({
    ...option,
    total: successfulOrders.reduce((sum, order) => sum + order.items.filter((item) => item.kategori.toLocaleLowerCase("id") === option.value).reduce((itemSum, item) => itemSum + item.qty * item.harga, 0), 0),
  }));
  const categoryTotal = Math.max(1, categoryTotals.reduce((sum, item) => sum + item.total, 0));

  function validFilters() {
    if (!validDates) {
      notify("Pilih tanggal mulai dan akhir yang valid; tanggal mulai tidak boleh melewati tanggal akhir.", "error");
      return false;
    }
    return true;
  }

  function resetFilters() {
    setReportType("Tahunan");
    setPeriod("Bulan Ini");
    setYear("2026");
    setMonth(months[new Date().getMonth()]);
    setCategory("Semua");
    setOrderStatus("Semua");
    setStartDate("");
    setEndDate("");
    setSearch("");
    setPage(1);
  }

  function openPreview() {
    if (!validFilters()) return;
    setZoom(0.82);
    setShowPreview(true);
  }

  function exportCsv() {
    if (!validFilters()) return;
    downloadCsv(filteredOrders);
    notify("Laporan CSV dari data backend berhasil diunduh.");
  }

  function exportPdf() {
    if (validFilters()) window.print();
  }

  return <section className={`${styles.page} sales-report-page`} aria-label="Laporan Penjualan">
    <header className={styles.header}>
      <div><div className={styles.eyebrow}>ANALISIS TRANSAKSI</div><h1>Laporan Penjualan</h1><p>{loading ? "Memuat data transaksi…" : `${filteredOrders.length} transaksi • ringkasan pesanan nonbatal, termasuk yang belum lunas`}</p></div>
      <div className={styles.headerActions}>
        <button type="button" className={styles.secondaryButton} onClick={openPreview}><Icon name="eye" />Preview</button>
        <button type="button" className={styles.secondaryButton} onClick={exportCsv}><Icon name="download" />Export CSV</button>
        <button type="button" className={styles.primaryButton} onClick={exportPdf}><Icon name="download" />Export PDF</button>
      </div>
    </header>

    {error && <p role="alert" className={styles.error}>{error}</p>}

    <section className={styles.filterPanel} aria-label="Filter laporan">
      <select aria-label="Jenis laporan" value={reportType} onChange={(event) => { setReportType(event.target.value as ReportType); setPage(1); }}><option>Tahunan</option><option>Bulanan</option><option>Transaksi</option></select>
      {reportType !== "Transaksi" && <select aria-label="Tahun laporan" value={year} onChange={(event) => { setYear(event.target.value); setPage(1); }}>{["2024", "2025", "2026", "2027"].map((item) => <option key={item}>{item}</option>)}</select>}
      {reportType === "Bulanan" && <select aria-label="Bulan laporan" value={month} onChange={(event) => { setMonth(event.target.value); setPage(1); }}>{months.map((item) => <option key={item}>{item}</option>)}</select>}
      {reportType === "Transaksi" && <div className={styles.periodTabs} aria-label="Periode laporan">{periods.map((item) => <button type="button" key={item} className={period === item ? styles.activePeriod : ""} aria-pressed={period === item} onClick={() => { setPeriod(item); setPage(1); }}>{item}</button>)}</div>}
      {reportType === "Transaksi" && period === "Rentang Tanggal" && <div className={styles.dateRange}><input type="date" aria-label="Tanggal mulai laporan" value={startDate} onChange={(event) => { setStartDate(event.target.value); setPage(1); }} /><span>hingga</span><input type="date" aria-label="Tanggal akhir laporan" value={endDate} onChange={(event) => { setEndDate(event.target.value); setPage(1); }} /></div>}
      <select aria-label="Kategori produk" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="Semua">Semua kategori</option>{categoryOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
      <select aria-label="Status pesanan" value={orderStatus} onChange={(event) => { setOrderStatus(event.target.value); setPage(1); }}><option value="Semua">Semua status</option>{statusOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
      <button type="button" className={styles.primaryButton} onClick={() => { if (validFilters()) { setPage(1); notify("Laporan diperbarui dari data backend."); } }}>Buat Laporan</button>
      <button type="button" className={styles.secondaryButton} onClick={resetFilters}>Reset Filter</button>
    </section>

    <div className={styles.metrics}>
      {[["Nilai pesanan", rupiah(totalSales)], ["Jumlah pesanan", String(successfulOrders.length)], ["Unit dipesan", `${soldUnits.toLocaleString("id-ID")} unit`], ["Kategori aktif", `${activeCategories} kategori`]].map(([label, value]) => <article className={styles.metricCard} key={label}><span>{label}</span><strong>{value}</strong><small>{loading ? "Data sedang dimuat" : "Berdasarkan filter transaksi"}</small></article>)}
    </div>

    <div className={styles.charts}>
      <section className={styles.chartCard}><div className={styles.cardHeading}><h2>Grafik Penjualan</h2><p>Nilai pesanan berhasil per bulan</p></div>
        <div className={styles.bars} role="img" aria-label="Grafik penjualan bulanan">{monthTotals.map((item) => <div key={item.label} title={`${item.label}: ${rupiah(item.total)}`}><span style={{ height: `${Math.max(item.total ? 5 : 0, (item.total / maxMonth) * 100)}%` }} /><small>{item.label}</small></div>)}</div>
      </section>
      <section className={styles.chartCard}><div className={styles.cardHeading}><h2>Nilai Pesanan per Kategori</h2><p>Kontribusi nilai transaksi</p></div>
        <div className={styles.categoryList}>{categoryTotals.map((item) => { const percentage = Math.round((item.total / categoryTotal) * 100); return <div key={item.value}><span>{item.label}</span><div><span style={{ display: "block", width: `${percentage}%`, height: "100%", background: "#37856b", borderRadius: 4 }} /></div><strong>{percentage}%</strong></div>; })}</div>
      </section>
    </div>

    <section className={styles.transactions}><div className={styles.cardHeading}><h2>Rincian Transaksi</h2><p>{filteredOrders.length} transaksi ditampilkan</p></div>
      <label className={styles.search}><Icon name="search" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Cari transaksi..." aria-label="Cari transaksi" /></label>
      <div className={styles.tableWrap}><table><thead><tr>{["ID", "Pelanggan", "Produk", "Kuantitas", "Tanggal", "Total", "Status"].map((item) => <th key={item}>{item}</th>)}</tr></thead>
        <tbody>{pageOrders.map((order) => <tr key={order.nomor}><td>{order.nomor}</td><td>{order.customer.nama}</td><td>{order.items.map((item) => item.nama).join(", ")}</td><td>{order.items.reduce((sum, item) => sum + item.qty, 0).toLocaleString("id-ID")}</td><td>{new Date(order.tanggal).toLocaleDateString("id-ID")}</td><td>{rupiah(order.total)}</td><td>{statusOptions.find((option) => option.value === order.status)?.label ?? order.status}</td></tr>)}
          {!pageOrders.length && <tr><td colSpan={7}><div className={styles.emptyState}><strong>{loading ? "Memuat transaksi" : search.trim() ? "Transaksi tidak ditemukan" : "Belum ada transaksi"}</strong><p>{error || (search.trim() ? "Coba kata kunci pencarian lain." : "Transaksi sesuai filter akan tampil di sini.")}</p></div></td></tr>}
        </tbody>
      </table></div>
      <div className={styles.pagination}><div><span>Menampilkan {filteredOrders.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filteredOrders.length)} dari {filteredOrders.length} data</span><label>Tampilkan <select value={String(pageSize)} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>{[10, 25, 50].map((item) => <option key={item}>{item}</option>)}</select></label></div><div><button type="button" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} aria-label="Halaman sebelumnya">‹</button><button type="button" className={styles.currentPage} aria-current="page">{page} / {pageCount}</button><button type="button" disabled={page >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} aria-label="Halaman berikutnya">›</button></div></div>
    </section>

    {showPreview && <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) setShowPreview(false); }}>
      <section className={styles.previewShell} role="dialog" aria-modal="true" aria-labelledby="report-preview-title">
        <div className={styles.previewToolbar}><button type="button" onClick={() => setShowPreview(false)}>Kembali</button><span>Halaman 1 dari 1</span><button type="button" disabled>Sebelumnya</button><button type="button" disabled>Berikutnya</button><button type="button" aria-label="Perkecil preview" disabled={zoom <= 0.6} onClick={() => setZoom((value) => Math.max(0.6, Math.round((value - 0.1) * 100) / 100))}>−</button><button type="button" aria-label="Perbesar preview" disabled={zoom >= 1.2} onClick={() => setZoom((value) => Math.min(1.2, Math.round((value + 0.1) * 100) / 100))}>+</button><button type="button" className={styles.primaryButton} onClick={exportPdf}>Export PDF</button></div>
        <div className={styles.paperWrap}><article className={styles.paper} style={{ zoom }}>
          <header><span>FLUVIA × BAROKAH FARM</span><h2 id="report-preview-title">Laporan Penjualan</h2><p>Periode: {reportType === "Bulanan" ? `${month} ` : ""}{year}{reportType === "Transaksi" ? ` · ${period}${period === "Rentang Tanggal" ? ` (${startDate} – ${endDate})` : ""}` : ""}</p><small>Kategori: {categoryOptions.find((item) => item.value === category)?.label ?? category} · Status: {statusOptions.find((item) => item.value === orderStatus)?.label ?? orderStatus}</small></header>
          <div className={styles.previewStats}>{[["Nilai Pesanan", rupiah(totalSales)], ["Total Pesanan", String(successfulOrders.length)], ["Unit Dipesan", soldUnits.toLocaleString("id-ID")], ["Rata-rata", rupiah(successfulOrders.length ? totalSales / successfulOrders.length : 0)]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
          <table><thead><tr>{reportType === "Tahunan" ? ["No", "Bulan", "Transaksi", "Produk", "Total", "Rata-rata"].map((label) => <th key={label}>{label}</th>) : ["ID", "Pelanggan", "Produk", "Kuantitas", "Tanggal", "Total", "Status"].map((label) => <th key={label}>{label}</th>)}</tr></thead>
            <tbody>{reportType === "Tahunan" ? monthTotals.map((item, index) => { const monthOrders = successfulOrders.filter((order) => new Date(order.tanggal).getMonth() === index); const revenue = monthOrders.reduce((sum, order) => sum + order.total, 0); const qty = monthOrders.reduce((sum, order) => sum + order.items.reduce((itemSum, line) => itemSum + line.qty, 0), 0); return <tr key={item.label}><td>{index + 1}</td><td>{months[index]}</td><td>{monthOrders.length}</td><td>{qty}</td><td>{rupiah(revenue)}</td><td>{rupiah(monthOrders.length ? revenue / monthOrders.length : 0)}</td></tr>; }) : filteredOrders.slice(0, 30).map((order) => <tr key={order.nomor}><td>{order.nomor}</td><td>{order.customer.nama}</td><td>{order.items.map((item) => item.nama).join(", ")}</td><td>{order.items.reduce((sum, item) => sum + item.qty, 0)}</td><td>{new Date(order.tanggal).toLocaleDateString("id-ID")}</td><td>{rupiah(order.total)}</td><td>{statusOptions.find((option) => option.value === order.status)?.label ?? order.status}</td></tr>)}</tbody>
          </table><footer>FLUVIA • Barokah Farm • Halaman 1</footer>
        </article></div>
      </section>
    </div>}
  </section>;
}
