"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Fish } from "../Icons";
import { useNotifications } from "../NotificationProvider";
import { useApiQuery } from "../../lib/use-api-query";
import { apiRequest } from "../../lib/api";
import styles from "./AdminDashboard.module.css";
import ContentManagement from "./ContentManagement";
import FeedbackManagement from "./FeedbackManagement";
import InformationCenter from "./InformationCenter";
import OrderManagement from "./OrderManagement";
import ProductManagement from "./ProductManagement";
import SalesReport from "./SalesReport";
import SuperAdminTools from "../superadmin/SuperAdminTools";

type DashboardRole = "admin" | "superadmin";
type AdminAccount = { id: string; name: string; email: string; role: DashboardRole; photo?: string; created?: string; passwordChangeRequired?: boolean; passwordDaysLeft?: number };
type DashboardSummary = {
  value: number;
  verified: number;
  previousVerified?: number;
  total: number;
  customers: number;
  statuses: Record<string, number>;
  latest: Array<{ nomor: string; customer: string; date: string; status: string; total: number }>;
  stock: Array<{ id: string; name: string; category: string; stock: number; minimum: number | null; condition: string }>;
  activeProducts: number;
  lowStock: number;
  feedback?: Array<{ id: number; name: string; initials: string; date: string; rating: number; comment: string; status: string }>;
  products?: Array<{ name: string; units: number; value: number }>;
  months?: Array<{ month: string; orders: number; verified: number }>;
  categories?: Record<string, number>;
  inventory?: Record<string, Record<string, number>>;
  accounts?: { total: number; active: number; lastLogin: string | null };
  backup?: { filename?: string; createdAt?: string } | null;
  activity?: Array<{ id: number; name: string; action: string; targetId: string; date: string }>;
};
type AdminNotifications = { notifications: boolean; stockAlert: boolean; pendingOrders: number; lowStockProducts: number };
type AccountDialog = "profile" | "edit-profile" | "password" | "logout" | null;
type IconName =
  | "grid"
  | "cube"
  | "cart"
  | "message"
  | "edit"
  | "chart"
  | "info"
  | "users"
  | "money"
  | "bell"
  | "activity"
  | "box"
  | "alert"
  | "refresh"
  | "eye"
  | "star"
  | "help"
  | "calendar"
  | "settings";
type MenuItem = { label: string; icon: IconName; badge?: string };
type Metric = {
  label: string;
  value: string;
  note: string;
  icon: IconName;
  color: "green" | "amber" | "blue" | "red";
};

const iconShapes: Record<IconName, ReactNode> = {
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </>
  ),
  cube: (
    <>
      <path d="m12 3 8.5 4.5-8.5 4.4-8.5-4.4L12 3Z" />
      <path d="M3.5 7.5v9L12 21l8.5-4.5v-9M12 12v9" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 8H6" />
      <circle cx="10" cy="19" r="1" />
      <circle cx="18" cy="19" r="1" />
    </>
  ),
  message: (
    <>
      <path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-3.5-.8L4 20l1.2-3.5A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z" />
      <path d="M8 11h8M8 14h5" />
    </>
  ),
  edit: (
    <>
      <path d="m14 5 5 5M4 20l4.2-.8L20 7.4 16.6 4 4.8 15.8 4 20Z" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V11M10 20V5M16 20v-7M22 20H2" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.8M17 14a5 5 0 0 1 3.5 5" />
    </>
  ),
  money: (
    <>
      <path d="M12 3v18M17 6.5c-.7-1.1-2.2-1.8-4.3-1.8-2.6 0-4.2 1.2-4.2 3s1.3 2.7 4.4 3.2 4.4 1.4 4.4 3.3-1.7 3.2-4.5 3.2c-2.1 0-3.8-.7-4.8-2" />
    </>
  ),
  bell: (
    <>
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
    </>
  ),
  activity: (
    <>
      <path d="M3 12h4l3-7 4 14 3-7h4" />
    </>
  ),
  box: (
    <>
      <path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z" />
      <path d="m3.5 7.7 8.5 4.5 8.5-4.5M12 12.2V21" />
    </>
  ),
  alert: (
    <>
      <path d="m12 3 9.5 17h-19L12 3Z" />
      <path d="M12 9v5M12 17h.01" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 7v5h-5M4 17v-5h5" />
      <path d="M5.5 9a7 7 0 0 1 11.8-2L20 12M4 12l2.7 5a7 7 0 0 0 11.8-2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  star: (
    <>
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.8 9a2.3 2.3 0 1 1 3.9 1.7c-1 .9-1.7 1.2-1.7 2.8M12 17h.01" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  settings: (
    <>
      <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
      <path d="m19.4 15 .1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 1 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" />
    </>
  ),
};

function AppIcon({
  name,
  className,
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {iconShapes[name]}
    </svg>
  );
}

const sharedMenu: MenuItem[] = [
  { label: "Dashboard BI", icon: "grid" },
  { label: "Kelola Produk", icon: "cube" },
  { label: "Kelola Pesanan", icon: "cart", badge: "0" },
  { label: "Kelola Feedback", icon: "message" },
  { label: "Kelola Konten", icon: "edit" },
  { label: "Laporan Penjualan", icon: "chart" },
  { label: "Informasi", icon: "info" },
];

const superadminMenu: MenuItem[] = [
  { label: "Dashboard BI", icon: "grid" },
  { label: "Kelola Produk", icon: "cube" },
  { label: "Kelola Pesanan", icon: "cart", badge: "0" },
  { label: "Kelola Feedback", icon: "message" },
  { label: "Kelola Konten", icon: "edit" },
  { label: "Laporan Penjualan", icon: "chart" },
  { label: "Kelola Akun Admin", icon: "users" },
  { label: "Monitoring Aktivitas", icon: "activity" },
  { label: "Pengaturan Sistem", icon: "settings" },
  { label: "Backup & Pemulihan", icon: "box" },
  { label: "Informasi", icon: "info" },
];

const adminMetrics: Metric[] = [
  {
    label: "Nilai Pesanan",
    value: "Rp0",
    note: "belum ada data",
    icon: "money",
    color: "green",
  },
  {
    label: "Total Pesanan",
    value: "0",
    note: "belum ada data",
    icon: "cart",
    color: "green",
  },
  {
    label: "Pesanan Baru",
    value: "0",
    note: "belum ada data",
    icon: "bell",
    color: "amber",
  },
  {
    label: "Pesanan Diproses",
    value: "0",
    note: "belum ada data",
    icon: "activity",
    color: "blue",
  },
  {
    label: "Total Produk",
    value: "0",
    note: "belum ada data",
    icon: "box",
    color: "green",
  },
  {
    label: "Stok Menipis",
    value: "0",
    note: "belum ada data",
    icon: "alert",
    color: "red",
  },
];

const superadminMetrics: Metric[] = [
  {
    label: "Nilai Pesanan",
    value: "Rp0",
    note: "belum ada data",
    icon: "money",
    color: "green",
  },
  {
    label: "Total Pesanan",
    value: "0",
    note: "belum ada data",
    icon: "cart",
    color: "green",
  },
  {
    label: "Total Pelanggan",
    value: "0",
    note: "belum ada data",
    icon: "users",
    color: "green",
  },
  {
    label: "Total Produk",
    value: "0",
    note: "belum ada data",
    icon: "box",
    color: "green",
  },
  {
    label: "Penyelesaian",
    value: "0%",
    note: "belum ada data",
    icon: "activity",
    color: "green",
  },
  {
    label: "Admin Aktif",
    value: "0 / 0",
    note: "belum ada data",
    icon: "users",
    color: "green",
  },
];

function formatMoney(value: number | undefined) {
  return value === undefined ? "—" : `Rp${new Intl.NumberFormat("id-ID").format(value)}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

function TrendChart({ months }: { months: DashboardSummary["months"] }) {
  const points = (months ?? []).map((month, index, all) => {
    const value = month.verified;
    const max = Math.max(1, ...all.map((entry) => entry.verified));
    return `${all.length === 1 ? 220 : 12 + (index * 416) / Math.max(1, all.length - 1)} ${140 - (value / max) * 112}`;
  });
  const path = points.length > 1 ? `M ${points.join(" L ")}` : points.length === 1 ? `M 12 ${points[0].split(" ")[1]} L 428 ${points[0].split(" ")[1]}` : "M 12 140 L 428 140";
  return (
    <div className={styles.chartWrap}>
      <svg
        aria-label={`Tren pembayaran terverifikasi, total ${formatMoney((months ?? []).reduce((total, month) => total + month.verified, 0))}`}
        className={styles.salesChart}
        preserveAspectRatio="none"
        role="img"
        viewBox="0 0 440 150"
      >
        {[24, 58, 92, 126].map((y) => (
          <line className={styles.gridLine} key={y} x1="8" x2="432" y1={y} y2={y} />
        ))}
        <path className={styles.salesLine} d={path} />
      </svg>
      {points.length === 0 && <div className={styles.chartEmpty}>Belum ada data pembayaran terverifikasi</div>}
    </div>
  );
}

function StatusDistribution({ summary }: { summary: DashboardSummary | null }) {
  const counts = summary?.statuses ?? {};
  const total = summary?.total ?? 0;
  const statuses = [
    { name: "Selesai", count: counts.selesai ?? 0, color: "statusGreen" },
    { name: "Diproses", count: (counts.diproses ?? 0) + (counts.siap_dikirim ?? 0) + (counts.pembayaran_diverifikasi ?? 0), color: "statusBlue" },
    { name: "Menunggu", count: (counts.menunggu_konfirmasi ?? 0) + (counts.menunggu_pembayaran ?? 0), color: "statusAmber" },
    { name: "Dibatalkan", count: counts.dibatalkan ?? 0, color: "statusRed" },
  ];

  return (
    <section className={`${styles.panel} ${styles.statusPanel}`}>
      <div className={styles.panelHeading}>
        <h2>Distribusi Status Pesanan</h2>
        <p>Komposisi status pesanan periode ini</p>
      </div>
      <div className={styles.statusContent}>
        <div className={styles.orderCount}>
          <strong>{summary ? total : "—"}</strong>
          <span>pesanan</span>
        </div>
        <ul className={styles.statusLegend}>
          {statuses.map((status) => (
            <li key={status.name}>
              <span className={`${styles.statusDot} ${styles[status.color]}`} />
              <span>{status.name}</span>
              <strong>{total ? `${Math.round((status.count / total) * 100)}%` : "0%"}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProductRanking({ products }: { products: DashboardSummary["products"] }) {
  const max = Math.max(1, ...(products ?? []).map((item) => item.units));
  return (
    <section className={`${styles.panel} ${styles.productsPanel}`}>
      <div className={styles.panelHeading}>
        <h2>Produk Terlaris</h2>
        <p>Urutan nilai pesanan; batang menunjukkan unit dipesan</p>
      </div>
      {products && products.length > 0 ? (
        <div className={styles.productBars}>
          {products.map((product) => (
            <div className={styles.productBarRow} key={product.name}>
              <span className={styles.productName}>{product.name}</span>
              <span className={styles.barTrack}>
                <span className={styles.barFill} style={{ width: `${Math.max(4, (product.units / max) * 100)}%` }} />
              </span>
              <strong>{product.units}</strong>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>Belum ada data produk terjual</div>
      )}
    </section>
  );
}

function OrderGrowth({ months }: { months: DashboardSummary["months"] }) {
  const points = (months ?? []).map((month, index, all) => {
    const max = Math.max(1, ...all.map((entry) => entry.orders));
    return `${all.length === 1 ? 130 : 8 + (index * 244) / Math.max(1, all.length - 1)} ${140 - (month.orders / max) * 112}`;
  });
  return (
    <section className={`${styles.panel} ${styles.growthPanel}`}>
      <div className={styles.panelHeading}>
        <h2>Perkembangan Pesanan</h2>
        <p>Jumlah pesanan setiap bulan</p>
      </div>
      <svg
        aria-label="Grafik perkembangan pesanan kosong, total 0"
        className={styles.growthChart}
        preserveAspectRatio="none"
        role="img"
        viewBox="0 0 260 155"
      >
        {[32, 68, 104, 140].map((y) => (
          <line className={styles.gridLine} key={y} x1="4" x2="256" y1={y} y2={y} />
        ))}
        <path className={styles.growthLine} d={points.length > 1 ? `M ${points.join(" L ")}` : points.length === 1 ? `M 8 ${points[0].split(" ")[1]} L 252 ${points[0].split(" ")[1]}` : "M 8 140 L 252 140"} />
      </svg>
      {!months?.length && <div className={styles.growthEmpty}>Belum ada data pesanan</div>}
    </section>
  );
}

function RecentOrders({ onViewOrders, rows }: { onViewOrders: () => void; rows: DashboardSummary["latest"] }) {
  return (
    <section className={`${styles.panel} ${styles.tablePanel}`}>
      <div className={styles.panelHeadingRow}>
        <div className={styles.panelHeading}>
          <h2>Pesanan Terbaru</h2>
          <p>Pesanan yang perlu dipantau hari ini</p>
        </div>
        <button className={styles.textAction} onClick={onViewOrders} type="button">
          Lihat semua <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className={styles.tableScroll}>
        <table className={styles.ordersTable}>
          <thead>
            <tr>
              <th>ID Pesanan</th>
              <th>Pelanggan</th>
              <th>Tanggal</th>
              <th>Total</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((order) => (
                <tr key={order.nomor}>
                  <td className={styles.orderId}>{order.nomor}</td>
                  <td>{order.customer}</td>
                  <td>{formatDate(order.date)}</td>
                  <td className={styles.orderTotal}>{formatMoney(order.total)}</td>
                  <td>
                    <span className={styles.orderStatus}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <button className={styles.detailButton} type="button">
                      <AppIcon className={styles.inlineIcon} name="eye" /> Detail
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className={styles.emptyTableCell} colSpan={6}>
                  Belum ada pesanan
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function StockInformation({ onViewProducts, items }: { onViewProducts: () => void; items: DashboardSummary["stock"] }) {
  return (
    <section className={`${styles.panel} ${styles.stockPanel}`}>
      <div className={styles.panelHeadingRow}>
        <div className={styles.panelHeading}>
          <h2>Informasi Stok</h2>
          <p>Kondisi stok produk terkini</p>
        </div>
        <button className={styles.textAction} onClick={onViewProducts} type="button">
          Kelola stok
        </button>
      </div>
      <div className={styles.tableScroll}>
        <table className={styles.stockTable}>
          <thead>
            <tr>
              <th>Produk</th>
              <th>Stok / Minimum</th>
              <th>Kondisi</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? (
              items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    <span>{item.category}</span>
                  </td>
                  <td>
                    <strong>{new Intl.NumberFormat("id-ID").format(item.stock)}</strong>
                    <span>{item.minimum === null ? "Minimum belum diatur" : `Minimum ${new Intl.NumberFormat("id-ID").format(item.minimum)}`}</span>
                  </td>
                  <td>
                    <span className={`${styles.stockStatus} ${item.condition === "Aman" ? styles.stockSafe : styles.stockLow}`}>
                      {item.condition}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className={styles.emptyTableCell} colSpan={3}>
                  Belum ada data stok
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function LatestFeedback({ onViewFeedback, entries }: { onViewFeedback: () => void; entries: NonNullable<DashboardSummary["feedback"]> }) {
  return (
    <section className={`${styles.panel} ${styles.feedbackPanel}`}>
      <div className={styles.panelHeadingRow}>
        <div className={styles.panelHeading}>
          <h2>Feedback Terbaru</h2>
          <p>Ulasan pelanggan terbaru</p>
        </div>
        <button className={styles.textAction} onClick={onViewFeedback} type="button">
          Lihat semua
        </button>
      </div>
      <div className={styles.feedbackList}>
        {entries.length > 0 ? (
          entries.map((item) => (
            <article className={styles.feedbackItem} key={item.id}>
              <span className={styles.avatar}>{item.initials}</span>
              <div className={styles.feedbackCopy}>
                <div className={styles.feedbackNameRow}>
                  <strong>{item.name}</strong>
                  <span className={styles.rating}>
                    <AppIcon className={styles.inlineIcon} name="star" /> {item.rating.toFixed(1)}
                  </span>
                </div>
                <p>{item.comment}</p>
                <div className={styles.feedbackMeta}>
                  <span>{formatDate(item.date)}</span>
                  <span className={styles.newBadge}>Baru</span>
                </div>
              </div>
              <span className={styles.feedbackArrow} aria-hidden="true">
                →
              </span>
            </article>
          ))
        ) : (
          <div className={styles.emptyState}>Belum ada feedback</div>
        )}
      </div>
    </section>
  );
}

function MetricGrid({
  items,
  ariaLabel,
}: {
  items: Metric[];
  ariaLabel: string;
}) {
  return (
    <section className={styles.metricGrid} aria-label={ariaLabel}>
      {items.map((metric) => (
        <article className={styles.metricCard} key={metric.label}>
          <span className={`${styles.metricIcon} ${styles[metric.color]}`}>
            <AppIcon className={styles.metricSvg} name={metric.icon} />
          </span>
          <div className={styles.metricBody}>
            <p>{metric.label}</p>
            <strong>{metric.value}</strong>
            <span>{metric.note}</span>
          </div>
          <AppIcon className={styles.infoIcon} name="info" />
        </article>
      ))}
    </section>
  );
}

function AdminDashboardOverview({ onViewOrders, onViewProducts, onViewFeedback, summary }: { onViewOrders: () => void; onViewProducts: () => void; onViewFeedback: () => void; summary: DashboardSummary | null }) {
  const counts = summary?.statuses ?? {};
  const metricItems = adminMetrics.map((metric): Metric => {
    const values: Record<string, string> = {
      "Nilai Pesanan": formatMoney(summary?.value),
      "Total Pesanan": summary ? String(summary.total) : "—",
      "Pesanan Baru": summary ? String(counts.menunggu_konfirmasi ?? 0) : "—",
      "Pesanan Diproses": summary ? String((counts.diproses ?? 0) + (counts.siap_dikirim ?? 0)) : "—",
      "Total Produk": summary ? String(summary.activeProducts) : "—",
      "Stok Menipis": summary ? String(summary.lowStock) : "—",
    };
    return { ...metric, value: values[metric.label] ?? "—", note: summary ? (metric.label === "Nilai Pesanan" ? "Termasuk pesanan belum lunas" : "Data backend") : "Memuat data" };
  });
  return (
    <>
      <MetricGrid ariaLabel="Ringkasan bisnis Admin" items={metricItems} />

      <div className={styles.dashboardGrid}>
        <section className={`${styles.panel} ${styles.salesPanel}`}>
          <div className={styles.panelHeadingRow}>
            <div className={styles.panelHeading}>
              <h2>Tren Pembayaran Terverifikasi</h2>
              <p>Dikelompokkan berdasarkan bulan pembuatan pesanan</p>
            </div>
            <span className={styles.dateTag}>Periode terpilih</span>
          </div>
          <TrendChart months={summary?.months} />
        </section>
        <StatusDistribution summary={summary} />

        <ProductRanking products={summary?.products} />
        <OrderGrowth months={summary?.months} />
      </div>
      <RecentOrders onViewOrders={onViewOrders} rows={summary?.latest ?? []} />
      <div className={styles.supportGrid}>
        <StockInformation onViewProducts={onViewProducts} items={summary?.stock ?? []} />
        <LatestFeedback onViewFeedback={onViewFeedback} entries={summary?.feedback ?? []} />
      </div>
    </>
  );
}

function SuperadminDashboardOverview({ onViewActivity, summary }: { onViewActivity: () => void; summary: DashboardSummary | null }) {
  const counts = summary?.statuses ?? {};
  const finished = counts.selesai ?? 0;
  const completion = summary?.total ? Math.round((finished / summary.total) * 100) : 0;
  const metricItems = superadminMetrics.map((metric): Metric => {
    const values: Record<string, string> = {
      "Nilai Pesanan": formatMoney(summary?.value),
      "Total Pesanan": summary ? String(summary.total) : "—",
      "Total Pelanggan": summary ? String(summary.customers) : "—",
      "Total Produk": summary ? String(summary.activeProducts) : "—",
      "Penyelesaian": summary ? `${completion}%` : "—",
      "Admin Aktif": summary?.accounts ? `${summary.accounts.active} / ${summary.accounts.total}` : "—",
    };
    return { ...metric, value: values[metric.label] ?? "—", note: summary ? (metric.label === "Nilai Pesanan" ? "Termasuk pesanan belum lunas" : "Data backend") : "Memuat data" };
  });
  const categories = [
    { name: "Bibit Ikan", salesKey: "bibit", inventoryKey: "Bibit", color: "categoryGreen", hex: "#2d8b57" },
    { name: "Pakan Pelet", salesKey: "pakan", inventoryKey: "Pakan", color: "categoryBlue", hex: "#397ba3" },
    { name: "Vitamin", salesKey: "vitamin", inventoryKey: "Vitamin", color: "categoryAmber", hex: "#d4a640" },
    { name: "Obat", salesKey: "obat", inventoryKey: "Obat Ikan", color: "categoryRed", hex: "#b95f5b" },
  ] as const;
  const categoryTotal = Object.values(summary?.categories ?? {}).reduce((total, value) => total + value, 0);
  let categoryOffset = 0;
  const categoryStops = categories.map((category) => {
    const share = categoryTotal ? ((summary?.categories?.[category.salesKey] ?? 0) / categoryTotal) * 100 : 0;
    const start = categoryOffset;
    categoryOffset += share;
    return `${category.hex} ${start}% ${categoryOffset}%`;
  });
  const categoryGradient = categoryTotal ? `conic-gradient(${categoryStops.join(",")})` : undefined;
  const currentSales = summary?.verified ?? 0;
  const previousSales = summary?.previousVerified ?? 0;
  const maxSales = Math.max(1, currentSales, previousSales);
  const currentY = 140 - (currentSales / maxSales) * 112;
  const previousY = 140 - (previousSales / maxSales) * 112;
  const inventoryRows = categories.map((category) => {
    const inventory = summary?.inventory?.[category.inventoryKey] ?? {};
    const count = Object.values(inventory).reduce((total, value) => total + value, 0);
    const safe = inventory.Aman ?? 0;
    return { category, count, safePercent: count ? Math.round((safe / count) * 100) : 0 };
  });
  const systemDetails = [
    { label: "Total akun Admin", value: summary?.accounts ? `${summary.accounts.total} akun` : "—" },
    { label: "Admin aktif", value: summary?.accounts ? `${summary.accounts.active} akun` : "—" },
    { label: "Login terakhir", value: summary?.accounts?.lastLogin ? formatDate(summary.accounts.lastLogin) : "Belum ada data" },
    { label: "Status backup terakhir", value: summary?.backup ? "Tersedia" : "Belum ada data" },
    { label: "Waktu backup terakhir", value: summary?.backup?.createdAt ? formatDate(summary.backup.createdAt) : "—" },
  ];

  return (
    <>
      <MetricGrid ariaLabel="Ringkasan bisnis Super Admin" items={metricItems} />

      <div className={styles.superadminGrid}>
        <section className={`${styles.panel} ${styles.superadminSalesPanel}`}>
          <div className={styles.panelHeading}>
            <h2>Perbandingan Pembayaran Terverifikasi</h2>
            <p>Menurut tanggal pembuatan pesanan pada dua periode</p>
          </div>
          <div className={styles.chartLegend}>
            <span><i className={styles.currentLegend} />Periode berjalan</span>
            <span><i className={styles.previousLegend} />Periode sebelumnya</span>
          </div>
          <svg
            aria-label="Grafik perbandingan nominal terverifikasi dengan periode sebelumnya"
            className={styles.comparisonChart}
            preserveAspectRatio="none"
            role="img"
            viewBox="0 0 440 150"
          >
            {[24, 58, 92, 126].map((y) => (
              <line className={styles.gridLine} key={y} x1="8" x2="432" y1={y} y2={y} />
            ))}
            <path
              className={styles.salesLine}
              d={`M 12 ${currentY} L 428 ${currentY}`}
            />
            <path
              className={styles.previousSalesLine}
              d={`M 12 ${previousY} L 428 ${previousY}`}
            />
          </svg>
          <div className={styles.comparisonEmpty}>Periode ini {formatMoney(summary?.verified)} • sebelumnya {formatMoney(summary?.previousVerified)}</div>
        </section>

        <section className={`${styles.panel} ${styles.categoryPanel}`}>
          <div className={styles.panelHeading}>
            <h2>Kontribusi per Kategori</h2>
            <p>Persentase nilai pesanan nonbatal</p>
          </div>
          <div className={styles.categoryContent}>
            <div className={styles.categoryDonut} style={{ background: categoryGradient }}>
              <span><strong>{categoryTotal ? "100%" : "0%"}</strong><small>total</small></span>
            </div>
            <ul className={styles.categoryLegend}>
              {categories.map((category) => (
                <li key={category.name}>
                  <span className={`${styles.categoryDot} ${styles[category.color]}`} />
                  <span>{category.name}</span>
                  <strong>{categoryTotal ? `${Math.round(((summary?.categories?.[category.salesKey] ?? 0) / categoryTotal) * 100)}%` : "0%"}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${styles.panel} ${styles.performancePanel}`}>
          <div className={styles.panelHeading}>
            <h2>Nilai Pesanan Produk</h2>
            <p>Diurutkan berdasarkan nilai pesanan nonbatal</p>
          </div>
          {summary?.products?.length ? <div className={styles.emptyState}>{summary.products.map((item) => <p key={item.name}>{item.name} — {item.units} unit • {formatMoney(item.value)}</p>)}</div> : <div className={styles.emptyState}>Belum ada data penjualan produk</div>}
        </section>

        <section className={`${styles.panel} ${styles.completionPanel}`}>
          <div className={styles.panelHeading}>
            <h2>Tingkat Penyelesaian</h2>
            <p>Capaian pesanan selesai</p>
          </div>
          <div className={styles.completionContent}>
            <div className={styles.completionRing}>
              <span><strong>{summary ? `${completion}%` : "—"}</strong><small>Pesanan selesai</small></span>
            </div>
            <div className={styles.completionCopy}>
              <p>{finished} dari {summary?.total ?? 0} pesanan selesai</p>
              <div><span>Target bulanan</span><strong>—</strong></div>
            </div>
          </div>
        </section>

        <section className={`${styles.panel} ${styles.inventoryPanel}`}>
          <div className={styles.panelHeading}>
            <h2>Kondisi Persediaan</h2>
            <p>Proporsi kondisi stok per kategori</p>
          </div>
          <div className={styles.inventoryLegend}>
            <span><i className={styles.safeLegend} />Aman</span>
            <span><i className={styles.lowLegend} />Menipis</span>
            <span><i className={styles.emptyLegend} />Habis</span>
          </div>
          <div className={styles.inventoryRows}>
            {inventoryRows.map(({ category, count, safePercent }) => (
                <div className={styles.inventoryRow} key={category.name}>
                <span>{category.name}</span>
                  <div className={styles.inventoryTrack}><span style={{ width: `${safePercent}%` }} /></div>
                  <strong>{count}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className={`${styles.panel} ${styles.systemPanel}`}>
          <div className={styles.panelHeadingRow}>
            <div className={styles.panelHeading}>
              <h2>System Overview</h2>
              <p>Ringkasan administrasi sistem</p>
            </div>
            <span className={styles.systemTag}>Rekaman terakhir</span>
          </div>
          <dl className={styles.systemDetails}>
            {systemDetails.map((detail) => (
              <div key={detail.label}>
                <dt>{detail.label}</dt>
                <dd>{detail.value}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.systemNote}>
            <AppIcon name="info" />
            {summary ? "Ringkasan ini dimuat dari backend." : "Data ringkasan belum tersedia."}
          </p>
        </section>

        <section className={`${styles.panel} ${styles.activityPanel}`}>
          <div className={styles.panelHeadingRow}>
            <div className={styles.panelHeading}>
              <h2>Monitoring Aktivitas Admin</h2>
              <p>Jejak aktivitas pengelolaan terbaru</p>
            </div>
            <button className={styles.textAction} onClick={onViewActivity} type="button">Lihat riwayat</button>
          </div>
          {summary?.activity?.length ? <div className={styles.emptyState}>{summary.activity.map((item) => <p key={item.id}>{formatDate(item.date)} • {item.name}: {item.action} {item.targetId ? `(${item.targetId})` : ""}</p>)}</div> : <div className={styles.emptyState}>Belum ada aktivitas Admin</div>}
        </section>
      </div>
    </>
  );
}

export default function AdminDashboard({ role }: { role: DashboardRole }) {
  const router = useRouter();
  const { notify } = useNotifications();
  const isSuperadmin = role === "superadmin";
  const [account, setAccount] = useState<AdminAccount | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Dashboard BI");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationRefresh, setNotificationRefresh] = useState(0);
  const [accountDialog, setAccountDialog] = useState<AccountDialog>(null);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileDraft, setProfileDraft] = useState({ name: profileName, email: profileEmail });
  const [profilePhotoUrl, setProfilePhotoUrl] = useState("");
  const [profilePhotoDraftUrl, setProfilePhotoDraftUrl] = useState("");
  const [passwordDraft, setPasswordDraft] = useState({ current: "", next: "", confirm: "" });
  const [showPasswords, setShowPasswords] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [dashboardPeriod, setDashboardPeriod] = useState("Bulan Ini");
  const [dashboardStartDate, setDashboardStartDate] = useState("");
  const [dashboardEndDate, setDashboardEndDate] = useState("");
  const [dashboardRange, setDashboardRange] = useState<{ start: string; end: string } | null>(null);
  const [dashboardRefresh, setDashboardRefresh] = useState(0);
  const displayName = profileName;
  const roleLabel = isSuperadmin ? "Super Admin" : "Admin";
  const email = profileEmail;
  const username = account?.email.split("@")[0] ?? "—";
  const createdAt = account?.created ? new Date(account.created).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) : "—";
  const initials = profileName
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const menu = isSuperadmin ? superadminMenu : sharedMenu;
  const welcomeText = isSuperadmin
    ? `Selamat datang, ${profileName || "Super Admin"}. Berikut gambaran performa bisnis Fluvia.`
    : `Selamat datang, ${profileName || "Admin"}. Berikut prioritas operasional hari ini.`;

  useEffect(() => {
    let active = true;
    apiRequest<AdminAccount>("/api/v1/auth/session")
      .then((session) => {
        if (!active) return;
        if (session.role !== role) {
          router.replace(session.role === "superadmin" ? "/superadmin" : "/admin");
          return;
        }
        setAccount(session);
        setProfileName(session.name);
        setProfileEmail(session.email);
        setProfilePhotoUrl(session.photo ?? "");
        setAuthorized(true);
        if (session.passwordChangeRequired) setAccountError("Password perlu diperbarui sebelum fitur Admin dapat digunakan.");
      })
      .catch(() => {
        if (active) router.replace("/login");
      });
    return () => { active = false; };
  }, [role, router]);

  const now = new Date();
  const dateString = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  let start = new Date(now.getFullYear(), now.getMonth(), 1);
  let end = now;
  if (dashboardPeriod === "Hari Ini") start = now;
  if (dashboardPeriod === "7 Hari Terakhir") start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  if (dashboardPeriod === "Tahun Ini") start = new Date(now.getFullYear(), 0, 1);
  if (dashboardPeriod === "Rentang Tanggal" && dashboardRange) {
    start = new Date(`${dashboardRange.start}T00:00:00`);
    end = new Date(`${dashboardRange.end}T00:00:00`);
  }
  const dashboardQuery = new URLSearchParams({ mulai: dateString(start), sampai: dateString(end) });
  const dashboardPath = authorized && (dashboardPeriod !== "Rentang Tanggal" || dashboardRange)
    ? `/api/v1/admin/dashboard?${dashboardQuery.toString()}` : null;
  const { data: dashboardSummary, loading: dashboardLoading, error: dashboardError } = useApiQuery<DashboardSummary>(dashboardPath, dashboardRefresh);
  const { data: notificationData, loading: notificationLoading, error: notificationError } = useApiQuery<AdminNotifications>(
    authorized && notificationOpen ? "/api/v1/admin/pengaturan/notifikasi" : null, notificationRefresh);

  const notificationCount = notificationData
    ? notificationData.pendingOrders + notificationData.lowStockProducts
    : 0;

  useEffect(() => {
    if (!accountDialog && !profileMenuOpen && !notificationOpen) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountDialog(null);
        setProfileMenuOpen(false);
        setNotificationOpen(false);
      }
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [accountDialog, notificationOpen, profileMenuOpen]);

  function openAccountDialog(dialog: Exclude<AccountDialog, null>) {
    setProfileDraft({ name: profileName, email: profileEmail });
    setProfilePhotoDraftUrl(profilePhotoUrl);
    setPasswordDraft({ current: "", next: "", confirm: "" });
    setAccountError("");
    setNotificationOpen(false);
    setProfileMenuOpen(false);
    setAccountDialog(dialog);
  }

  async function saveProfile() {
    const name = profileDraft.name.trim();
    const nextEmail = profileDraft.email.trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      setAccountError("Masukkan nama lengkap dan alamat email yang valid.");
      return;
    }

    try {
      const updated = await apiRequest<AdminAccount>("/api/v1/auth/profile", {
        method: "PUT",
        body: { name, email: nextEmail, photo: profilePhotoDraftUrl },
      });
      setAccount(updated);
      setProfileName(updated.name);
      setProfileEmail(updated.email);
      setProfilePhotoUrl(updated.photo ?? "");
      setAccountDialog(null);
      notify("Profil berhasil diperbarui.");
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : "Profil gagal disimpan.");
    }
  }

  async function savePassword() {
    if (!passwordDraft.current || !passwordDraft.next || !passwordDraft.confirm) {
      setAccountError("Lengkapi semua kolom password.");
      return;
    }
    if (passwordDraft.next !== passwordDraft.confirm) {
      setAccountError("Konfirmasi password baru tidak cocok.");
      return;
    }
    if (passwordDraft.next.length < 12) {
      setAccountError("Password baru minimal 12 karakter.");
      return;
    }
    try {
      await apiRequest<void>("/api/v1/auth/password", {
        method: "PUT",
        body: { current: passwordDraft.current, newPassword: passwordDraft.next },
      });
      setAccountDialog(null);
      router.replace("/login");
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : "Password gagal diperbarui.");
    }
  }

  async function logout() {
    try {
      await apiRequest<void>("/api/v1/auth/logout", { method: "POST" });
    } catch {
      // The API may already have expired the session; the login screen is still the safe destination.
    } finally {
      router.replace("/login");
    }
  }

  if (!authorized) {
    return <div className="grid min-h-screen place-items-center bg-[#f5f7f6] text-sm text-[#52675f]">Memeriksa sesi akun...</div>;
  }

  return (
    <div className={`${styles.screen} admin-dashboard-screen`}>
      <aside className={styles.sidebar}>
        <Link className={styles.sideBrand} href="/login">
          <span className={styles.logoMark}>
            <Fish size={17} />
          </span>
          <span>
            <strong>Fluvia</strong>
            <small>BAROKAH FARM</small>
          </span>
        </Link>

        <div className={styles.menuLabel}>
          Menu {isSuperadmin ? "Super Admin" : "Admin"}
        </div>
        <nav className={styles.sideNav} aria-label="Menu administrasi">
          {menu.map((item) => (
            <button
              aria-current={activeMenu === item.label ? "page" : undefined}
              className={`${styles.navItem} ${activeMenu === item.label ? styles.navItemActive : ""}`}
              key={item.label}
              onClick={() => setActiveMenu(item.label)}
              type="button"
            >
              <span className={styles.navIcon}>
                <AppIcon name={item.icon} />
              </span>
              <span>{item.label}</span>
              {item.badge && <span className={styles.navBadge}>{item.badge}</span>}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.localNotice}>
            <AppIcon className={styles.sidebarIcon} name="users" />
            <div>
              <strong>Sesi terautentikasi</strong>
              <small>Akses dibatasi sesuai peran akun</small>
            </div>
          </div>
          <button className={styles.helpButton} type="button" onClick={() => setActiveMenu("Informasi")}>
            <AppIcon className={styles.sidebarIcon} name="help" />
            <span>
              <strong>Butuh bantuan?</strong>
              <small>Buka pusat informasi</small>
            </span>
          </button>
        </div>
      </aside>

      <header className={styles.topbar}>
        <Link className={styles.topbarBrand} href="/login">
          <span className={styles.logoMark}>
            <Fish size={17} />
          </span>
          <strong>Fluvia</strong>
        </Link>
        <nav className={styles.topNav} aria-label="Navigasi website">
          <Link href="/">Beranda ↗</Link>
          <Link href="/produk">Produk ↗</Link>
          <Link href="/pesanan">Pesanan ↗</Link>
        </nav>
        <div className={styles.topActions}>
          <div className={styles.notificationWrap}>
            <button
              aria-expanded={notificationOpen}
              aria-haspopup="dialog"
              aria-label={`Notifikasi, ${notificationCount} perlu ditinjau`}
              className={styles.notification}
              onClick={() => {
                setNotificationOpen((open) => !open);
                setProfileMenuOpen(false);
              }}
              type="button"
            >
              <AppIcon name="bell" />
            </button>
            {notificationOpen && (
              <section aria-label="Notifikasi" className={styles.notificationPanel} role="dialog">
                <div className={styles.notificationHeading}>
                  <strong>Notifikasi</strong>
                  <button type="button" onClick={() => setNotificationRefresh((value) => value + 1)} disabled={notificationLoading}>Segarkan</button>
                </div>
                {notificationLoading && <p className={styles.notificationStatus}>Memuat notifikasi…</p>}
                {notificationError && <p className={styles.notificationError} role="alert">{notificationError}</p>}
                {!notificationLoading && !notificationError && notificationData && <div className={styles.notificationItems}>
                  {notificationData.pendingOrders > 0 && <button type="button" onClick={() => { setActiveMenu("Kelola Pesanan"); setNotificationOpen(false); }}>
                    <strong>{notificationData.pendingOrders} pesanan menunggu konfirmasi</strong><span>Buka Kelola Pesanan →</span>
                  </button>}
                  {notificationData.lowStockProducts > 0 && <button type="button" onClick={() => { setActiveMenu("Kelola Produk"); setNotificationOpen(false); }}>
                    <strong>{notificationData.lowStockProducts} produk stok menipis atau habis</strong><span>Buka Kelola Produk →</span>
                  </button>}
                  {notificationCount === 0 && <div className={styles.notificationEmpty}>
                    <span aria-hidden="true"><AppIcon name="bell" /></span>
                    <strong>Belum ada peringatan aktif</strong>
                    <p>Pesanan dan stok akan muncul di sini sesuai pengaturan notifikasi.</p>
                  </div>}
                </div>}
              </section>
            )}
          </div>
          <div className={styles.profileMenuWrap}>
            <button
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              aria-label={`Menu akun ${displayName}`}
              className={styles.userProfile}
              onClick={() => {
                setProfileMenuOpen((open) => !open);
                setNotificationOpen(false);
              }}
              type="button"
            >
              <span className={styles.userAvatar}>
                {profilePhotoUrl ? <Image alt="" height={25} src={profilePhotoUrl} unoptimized width={25} /> : initials}
              </span>
              <span className={styles.profileText}>
                <strong>{displayName}</strong>
                <small>{roleLabel}</small>
              </span>
              <span className={styles.profileChevron} aria-hidden="true">⌄</span>
            </button>
            {profileMenuOpen && (
              <div className={styles.profileDropdown} role="menu">
                <div className={styles.profileIdentity}>
                  <span className={styles.userAvatar}>
                    {profilePhotoUrl ? <Image alt="" height={25} src={profilePhotoUrl} unoptimized width={25} /> : initials}
                  </span>
                  <span>
                    <strong>{displayName}</strong>
                    <small>{email}</small>
                  </span>
                </div>
                <button
                  onClick={() => {
                    openAccountDialog("profile");
                  }}
                  role="menuitem"
                  type="button"
                >
                  Profil Saya
                </button>
                <button
                  onClick={() => {
                    openAccountDialog("password");
                  }}
                  role="menuitem"
                  type="button"
                >
                  Ubah Password
                </button>
                <button
                  className={styles.profileLogout}
                  onClick={() => openAccountDialog("logout")}
                  role="menuitem"
                  type="button"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <section className={`${styles.workspace} ${activeMenu === "Informasi" ? styles.informationWorkspace : ""}`}>
        {account?.passwordDaysLeft !== undefined && account.passwordDaysLeft <= 7 && (
          <div className={styles.passwordNotice} role="status">
            <p>{account.passwordChangeRequired ? "Password sudah kedaluwarsa dan harus diganti." : account.passwordDaysLeft === 0 ? "Password sudah melewati masa berlaku." : `Password akan kedaluwarsa dalam ${account.passwordDaysLeft} hari.`} Ubah password untuk menjaga keamanan akun.</p>
            <button type="button" onClick={() => openAccountDialog("password")}>Ubah Password</button>
          </div>
        )}
        {activeMenu === "Dashboard BI" && (
          <>
            <div className={styles.pageTitleRow}>
              <div>
                <p className={styles.eyebrow}>Ringkasan bisnis • Data sistem</p>
                <h1>Dashboard {roleLabel}</h1>
                <p className={styles.welcomeText}>{welcomeText}</p>
              </div>
              <div className={styles.toolbar}>
                <div className={styles.dateDisplay}>
                  <AppIcon className={styles.dateIcon} name="calendar" />
                  <span>
                    Tanggal
                    <strong>{new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}</strong>
                  </span>
                </div>
                <select
                  aria-label="Periode dashboard"
                  onChange={(event) => {
                    setDashboardPeriod(event.target.value);
                    if (event.target.value === "Rentang Tanggal") setDashboardRange(null);
                  }}
                  value={dashboardPeriod}
                >
                  <option>Hari Ini</option>
                  <option>7 Hari Terakhir</option>
                  <option>Bulan Ini</option>
                  <option>Tahun Ini</option>
                  <option>Rentang Tanggal</option>
                </select>
                <button
                  className={styles.refreshButton}
                  onClick={() => setDashboardRefresh((value) => value + 1)}
                  type="button"
                >
                  <AppIcon name="refresh" /> {dashboardLoading ? "Memuat..." : "Segarkan"}
                </button>
              </div>
            </div>
            {dashboardPeriod === "Rentang Tanggal" && (
              <form
                className={styles.dashboardDateRange}
                onSubmit={(event) => {
                  event.preventDefault();
                  if (dashboardStartDate && dashboardEndDate && dashboardStartDate <= dashboardEndDate) {
                    setDashboardRange({ start: dashboardStartDate, end: dashboardEndDate });
                  }
                }}
              >
                <label>Dari <input max={dashboardEndDate || undefined} onChange={(event) => setDashboardStartDate(event.target.value)} required type="date" value={dashboardStartDate} /></label>
                <span>—</span>
                <label>Sampai <input min={dashboardStartDate || undefined} onChange={(event) => setDashboardEndDate(event.target.value)} required type="date" value={dashboardEndDate} /></label>
                <button type="submit">Terapkan</button>
              </form>
            )}
            {dashboardError && <p role="alert" className={styles.dashboardError}>{dashboardError}</p>}
            {dashboardLoading && <p className={styles.dashboardLoading}>Memuat ringkasan operasional dari backend…</p>}
            {isSuperadmin ? (
              <SuperadminDashboardOverview onViewActivity={() => setActiveMenu("Monitoring Aktivitas")} summary={dashboardSummary} />
            ) : (
              <AdminDashboardOverview
                onViewFeedback={() => setActiveMenu("Kelola Feedback")}
                onViewOrders={() => setActiveMenu("Kelola Pesanan")}
                onViewProducts={() => setActiveMenu("Kelola Produk")}
                summary={dashboardSummary}
              />
            )}
          </>
        )}

        {activeMenu === "Kelola Produk" && <ProductManagement />}
        {activeMenu === "Kelola Pesanan" && <OrderManagement role={role} />}
        {activeMenu === "Kelola Feedback" && <FeedbackManagement />}
        {activeMenu === "Kelola Konten" && <ContentManagement />}
        {activeMenu === "Laporan Penjualan" && <SalesReport />}
        {activeMenu === "Informasi" && <InformationCenter isSuperadmin={isSuperadmin} />}
        {isSuperadmin && <SuperAdminTools activeMenu={activeMenu} />}

        {activeMenu !== "Dashboard BI" &&
          activeMenu !== "Kelola Produk" &&
          activeMenu !== "Kelola Pesanan" &&
          activeMenu !== "Kelola Feedback" &&
          activeMenu !== "Kelola Konten" &&
          activeMenu !== "Laporan Penjualan" &&
          activeMenu !== "Informasi" &&
          !["Kelola Akun Admin", "Monitoring Aktivitas", "Pengaturan Sistem", "Backup & Pemulihan"].includes(activeMenu) && (
          <>
            <div className={styles.pageTitleRow}>
              <div>
                <p className={styles.eyebrow}>Administrasi • {roleLabel}</p>
                <h1>{activeMenu}</h1>
                <p className={styles.welcomeText}>{welcomeText}</p>
              </div>
            </div>
            <section className={`${styles.panel} ${styles.modulePlaceholder}`}>
              <h2>{activeMenu}</h2>
              <p>
                Tampilan modul ini disiapkan untuk pengembangan berikutnya. Menu
                yang tersedia mengikuti hak akses {roleLabel}.
              </p>
              <button
                className={styles.returnButton}
                onClick={() => setActiveMenu("Dashboard BI")}
                type="button"
              >
                Kembali ke dashboard
              </button>
            </section>
          </>
        )}

        <footer className={styles.footer}>
          <span>© 2025 Fluvia × Barokah Farm</span>
          <span>Informasi ditampilkan dari layanan Fluvia</span>
        </footer>
      </section>

      {accountDialog && (
        <div
          className={styles.accountBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAccountDialog(null);
          }}
        >
          {accountDialog === "profile" && (
            <section aria-labelledby="account-profile-title" aria-modal="true" className={styles.accountDialog} role="dialog">
              <button aria-label="Tutup" className={styles.accountClose} onClick={() => setAccountDialog(null)} type="button">×</button>
              <div className={styles.accountDialogHeader}>
                <span className={styles.accountAvatar}>
                  {profilePhotoDraftUrl ? <Image alt="" height={64} src={profilePhotoDraftUrl} unoptimized width={64} /> : initials}
                </span>
                <div>
                  <p>Profil Pengguna</p>
                  <h2 id="account-profile-title">{profileName}</h2>
                  <span>{roleLabel}</span>
                </div>
              </div>
              <dl className={styles.profileDetails}>
                <div><dt>Email</dt><dd>{profileEmail}</dd></div>
                <div><dt>Username</dt><dd>{username}</dd></div>
                <div><dt>Role</dt><dd>{roleLabel}</dd></div>
                <div><dt>Status akun</dt><dd><span className={styles.accountStatus}>Aktif</span></dd></div>
                <div><dt>Tanggal dibuat</dt><dd>{createdAt}</dd></div>
                <div><dt>Login terakhir</dt><dd>Baru saja</dd></div>
              </dl>
              <footer className={styles.accountActions}>
                <button className={styles.accountSecondary} onClick={() => setAccountDialog(null)} type="button">Tutup</button>
                <button
                  className={styles.accountPrimary}
                  onClick={() => openAccountDialog("edit-profile")}
                  type="button"
                >
                  Edit Profil
                </button>
              </footer>
            </section>
          )}

          {accountDialog === "edit-profile" && (
            <section aria-labelledby="edit-profile-title" aria-modal="true" className={styles.accountDialog} role="dialog">
              <button aria-label="Tutup" className={styles.accountClose} onClick={() => setAccountDialog(null)} type="button">×</button>
              <div className={styles.accountDialogHeader}>
                <span className={styles.accountAvatar}>
                  {profilePhotoDraftUrl ? <Image alt="" height={64} src={profilePhotoDraftUrl} unoptimized width={64} /> : initials}
                </span>
                <div>
                  <p>Profil Pengguna</p>
                  <h2 id="edit-profile-title">{profileName}</h2>
                  <span>{roleLabel}</span>
                </div>
              </div>
              <div className={styles.accountForm}>
                <label className={styles.photoField}>
                  <span className={styles.photoPreview}>
                    {profilePhotoDraftUrl ? <Image alt="" height={44} src={profilePhotoDraftUrl} unoptimized width={44} /> : initials}
                  </span>
                  <span>
                    <strong>Foto profil</strong>
                    <span className={styles.photoPicker}>Pilih Foto</span>
                  </span>
                  <input
                    accept="image/*"
                    aria-label="Pilih foto profil"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      if (!file.type.startsWith("image/")) {
                        setAccountError("Pilih file gambar untuk foto profil.");
                        return;
                      }
                      const reader = new FileReader();
                      reader.onerror = () => setAccountError("Foto profil gagal dibaca. Coba pilih file lain.");
                      reader.onload = () => {
                        if (typeof reader.result !== "string") {
                          setAccountError("Foto profil gagal dibaca. Coba pilih file lain.");
                          return;
                        }
                        setProfilePhotoDraftUrl(reader.result);
                        setAccountError("");
                      };
                      reader.readAsDataURL(file);
                    }}
                    type="file"
                  />
                </label>
                <label>
                  Nama lengkap *
                  <input
                    onChange={(event) => setProfileDraft((draft) => ({ ...draft, name: event.target.value }))}
                    value={profileDraft.name}
                  />
                </label>
                <label>
                  Email *
                  <input
                    autoComplete="email"
                    onChange={(event) => setProfileDraft((draft) => ({ ...draft, email: event.target.value }))}
                    type="email"
                    value={profileDraft.email}
                  />
                </label>
              </div>
              {accountError && <p className={styles.accountError} role="alert">{accountError}</p>}
              <footer className={styles.accountActions}>
                <button
                  className={styles.accountSecondary}
                  onClick={() => {
                    setProfilePhotoDraftUrl(profilePhotoUrl);
                    setAccountError("");
                    setAccountDialog("profile");
                  }}
                  type="button"
                >
                  Batal
                </button>
                <button className={styles.accountPrimary} onClick={saveProfile} type="button">Simpan Profil</button>
              </footer>
            </section>
          )}

          {accountDialog === "password" && (
            <section aria-labelledby="password-title" aria-modal="true" className={styles.accountDialog} role="dialog">
              <button aria-label="Tutup" className={styles.accountClose} onClick={() => setAccountDialog(null)} type="button">×</button>
              <div className={styles.passwordHeader}>
                <div>
                  <h2 id="password-title">Ubah Password</h2>
                  <p>Password diperbarui pada akun backend. Setelah berhasil, Anda perlu login kembali.</p>
                </div>
              </div>
              <div className={`${styles.accountForm} ${styles.passwordForm}`}>
                {([
                  ["current", "Password Lama *"],
                  ["next", "Password Baru *"],
                  ["confirm", "Konfirmasi Password Baru *"],
                ] as const).map(([field, label]) => (
                  <label key={field}>
                    {label}
                    <input
                      autoComplete={field === "current" ? "current-password" : "new-password"}
                      onChange={(event) => setPasswordDraft((draft) => ({ ...draft, [field]: event.target.value }))}
                      type={showPasswords ? "text" : "password"}
                      value={passwordDraft[field]}
                    />
                  </label>
                ))}
              </div>
              <label className={styles.showPasswords}>
                <input checked={showPasswords} onChange={(event) => setShowPasswords(event.target.checked)} type="checkbox" />
                Tampilkan semua password
              </label>
              {accountError && <p className={styles.accountError} role="alert">{accountError}</p>}
              <footer className={styles.accountActions}>
                <button className={styles.accountSecondary} onClick={() => setAccountDialog(null)} type="button">Batal</button>
                <button className={styles.accountPrimary} onClick={savePassword} type="button">Simpan Password</button>
              </footer>
            </section>
          )}

          {accountDialog === "logout" && (
            <section aria-labelledby="logout-title" aria-modal="true" className={styles.logoutDialog} role="dialog">
              <button aria-label="Tutup" className={styles.accountClose} onClick={() => setAccountDialog(null)} type="button">×</button>
              <span aria-hidden="true" className={styles.logoutIcon}>↗</span>
              <h2 id="logout-title">Keluar dari akun?</h2>
              <p>Anda akan keluar dari sesi Fluvia saat ini. Pastikan semua perubahan sudah tersimpan.</p>
              <footer className={styles.accountActions}>
                <button className={styles.accountSecondary} onClick={() => setAccountDialog(null)} type="button">Batal</button>
                <button className={styles.logoutConfirm} onClick={logout} type="button">Ya, Logout</button>
              </footer>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
