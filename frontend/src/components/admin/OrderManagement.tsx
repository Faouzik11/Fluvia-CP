"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../lib/api";
import styles from "./OrderManagement.module.css";

type Role = "admin" | "superadmin";
type OrderStatus = "menunggu_konfirmasi" | "menunggu_pembayaran" | "pembayaran_diverifikasi" | "diproses" | "siap_dikirim" | "selesai" | "dibatalkan";
type Order = {
  nomor: string;
  tanggal: string;
  customer: { nama: string; whatsapp: string; alamat: string; kota: string; provinsi: string; area: string; catatan?: string };
  items: Array<{ id: string; nama: string; qty: number; satuan: string }>;
  total: number;
  dibayarSekarang: number;
  verifiedAmount: number;
  status: OrderStatus;
};

const statusOptions: Array<OrderStatus | "Semua"> = [
  "Semua", "menunggu_konfirmasi", "menunggu_pembayaran", "pembayaran_diverifikasi",
  "diproses", "siap_dikirim", "selesai", "dibatalkan",
];
const statusLabels: Record<OrderStatus, string> = {
  menunggu_konfirmasi: "Menunggu Konfirmasi",
  menunggu_pembayaran: "Menunggu Pembayaran",
  pembayaran_diverifikasi: "Pembayaran Diverifikasi",
  diproses: "Diproses",
  siap_dikirim: "Siap Dikirim",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};

function money(value: number) {
  return `Rp${new Intl.NumberFormat("id-ID").format(value)}`;
}

function dateLabel(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

export default function OrderManagement({ role }: { role: Role }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderStatus | "Semua">("Semua");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await apiRequest<Order[]>("/api/v1/admin/pesanan"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Daftar pesanan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<Order[]>("/api/v1/admin/pesanan", { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setOrders(data); })
      .catch((reason: unknown) => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Data gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id");
    return orders.filter((order) => {
      const matchesStatus = status === "Semua" || order.status === status;
      const text = [order.nomor, order.customer.nama, order.customer.whatsapp, ...order.items.map((item) => item.nama)].join(" ").toLocaleLowerCase("id");
      return matchesStatus && (!query || text.includes(query));
    });
  }, [orders, search, status]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const pendingCount = orders.filter((item) => item.status === "menunggu_konfirmasi").length;

  async function changeOrder(order: Order, action: "konfirmasi" | "verifikasi" | "lanjut" | "batalkan") {
    let totalTerverifikasi: number | undefined;
    if (action === "verifikasi") {
      const entered = window.prompt(
        `Masukkan total pembayaran terverifikasi secara kumulatif. Saat ini ${money(order.verifiedAmount)} dari ${money(order.total)}.`,
        String(order.verifiedAmount >= order.dibayarSekarang ? order.total : order.dibayarSekarang),
      );
      if (entered === null) return;
      totalTerverifikasi = Number(entered.replace(/[^0-9]/g, ""));
      if (!Number.isSafeInteger(totalTerverifikasi) || totalTerverifikasi <= order.verifiedAmount || totalTerverifikasi > order.total) {
        setError("Nominal harus lebih besar dari pembayaran terverifikasi sebelumnya dan tidak melebihi total pesanan.");
        return;
      }
    }
    if (action === "batalkan" && !window.confirm(`Batalkan pesanan ${order.nomor}? Stok yang dipesan akan dikembalikan.`)) return;

    setSaving(order.nomor);
    setError("");
    try {
      await apiRequest<Order>(`/api/v1/admin/pesanan/${encodeURIComponent(order.nomor)}`, {
        method: "PATCH",
        body: {
          aksi: action,
          statusAwal: order.status,
          nominalAwal: order.verifiedAmount,
          ...(totalTerverifikasi === undefined ? {} : { totalTerverifikasi }),
        },
      });
      setLoading(true);
      await loadOrders();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Perubahan pesanan gagal disimpan.");
    } finally {
      setSaving("");
    }
  }

  function actions(order: Order) {
    const buttonClass = styles.actionButton;
    if (order.status === "menunggu_konfirmasi") return <>
      <button className={buttonClass} disabled={saving === order.nomor} onClick={() => void changeOrder(order, "konfirmasi")} type="button">Konfirmasi</button>
      <button className={`${buttonClass} ${styles.dangerButton}`} disabled={saving === order.nomor} onClick={() => void changeOrder(order, "batalkan")} type="button">Batalkan</button>
    </>;
    if (order.status === "menunggu_pembayaran") return <>
      {role === "admin" && <button className={buttonClass} disabled={saving === order.nomor} onClick={() => void changeOrder(order, "verifikasi")} type="button">Verifikasi</button>}
      {order.verifiedAmount === 0 && <button className={`${buttonClass} ${styles.dangerButton}`} disabled={saving === order.nomor} onClick={() => void changeOrder(order, "batalkan")} type="button">Batalkan</button>}
    </>;
    if (["pembayaran_diverifikasi", "diproses", "siap_dikirim"].includes(order.status)) {
      const label = order.status === "pembayaran_diverifikasi" ? "Mulai Proses" : order.status === "diproses" ? "Siap Dikirim" : "Selesaikan";
      return <>
        {role === "admin" && order.verifiedAmount < order.total && <button className={buttonClass} disabled={saving === order.nomor} onClick={() => void changeOrder(order, "verifikasi")} type="button">Verifikasi Pelunasan</button>}
        <button className={buttonClass} disabled={saving === order.nomor || (order.status === "diproses" && order.verifiedAmount < order.total)} onClick={() => void changeOrder(order, "lanjut")} type="button">{label}</button>
      </>;
    }
    return <span>—</span>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>Operasional Pesanan</p>
          <h1>Kelola Pesanan</h1>
          <p className={styles.subtitle}>{pendingCount} pesanan menunggu konfirmasi • {orders.length} pesanan tersimpan</p>
        </div>
        <button className={styles.resetButton} disabled={loading} onClick={() => { setLoading(true); setError(""); void loadOrders(); }} type="button">Muat ulang</button>
      </div>

      <section className={styles.orderPanel} aria-label="Daftar pesanan">
        <div className={styles.filters}>
          <label className={styles.searchBox}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></svg>
            <input onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Cari nomor, pelanggan, atau produk..." value={search} />
          </label>
          <select aria-label="Filter status pesanan" onChange={(event) => { setStatus(event.target.value as OrderStatus | "Semua"); setPage(1); }} value={status}>
            {statusOptions.map((item) => <option key={item} value={item}>{item === "Semua" ? item : statusLabels[item]}</option>)}
          </select>
          <button className={styles.resetButton} onClick={() => { setSearch(""); setStatus("Semua"); setPage(1); }} type="button">Reset</button>
        </div>
        {error && <p className={styles.errorBanner} role="alert">{error}</p>}
        <div className={styles.tableScroll}>
          <table className={styles.orderTable}>
            <thead><tr><th>ID & Produk</th><th>Pelanggan</th><th>Tanggal</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {visible.map((order) => (
                <tr key={order.nomor}>
                  <td className={styles.orderCell}><strong>{order.nomor}</strong><small>{order.items.map((item) => `${item.nama} × ${item.qty} ${item.satuan}`).join(", ")}</small></td>
                  <td className={styles.orderCell}><strong>{order.customer.nama}</strong><small>{order.customer.whatsapp}</small>
                    <details><summary>Detail pengiriman</summary><p>{order.customer.alamat}</p><p>{order.customer.kota}, {order.customer.provinsi} ({order.customer.area})</p>{order.customer.catatan && <p>Catatan: {order.customer.catatan}</p>}</details>
                  </td>
                  <td>{dateLabel(order.tanggal)}</td>
                  <td>{money(order.total)}<small className={styles.paymentLine}>Terverifikasi: {money(order.verifiedAmount)}</small></td>
                  <td><span className={styles.statusLabel}>{statusLabels[order.status] ?? order.status}</span></td>
                  <td className={styles.actionCell}>{saving === order.nomor ? <span>Menyimpan…</span> : actions(order)}</td>
                </tr>
              ))}
              {!loading && visible.length === 0 && <tr><td className={styles.emptyCell} colSpan={6}><strong>{error ? "Daftar pesanan belum dapat dimuat" : "Tidak ada pesanan pada filter ini"}</strong><span>{error ? "Periksa koneksi backend atau sesi Admin." : "Pesanan baru akan tampil di sini setelah checkout berhasil."}</span></td></tr>}
              {loading && <tr><td className={styles.emptyCell} colSpan={6}>Memuat pesanan…</td></tr>}
            </tbody>
          </table>
        </div>
        <div aria-live="polite" className={styles.resultCount}>
          <span>Menampilkan {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} dari {filtered.length} data</span>
          <div className={styles.paginationControls}>
            <label>Tampilkan<select onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} value={pageSize}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></select></label>
            <button aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} type="button">‹</button>
            <button aria-current="page" className={styles.currentPage} type="button">{page}</button>
            <button aria-label="Halaman berikutnya" disabled={page >= pages} onClick={() => setPage((value) => Math.min(pages, value + 1))} type="button">›</button>
          </div>
        </div>
      </section>
    </div>
  );
}
