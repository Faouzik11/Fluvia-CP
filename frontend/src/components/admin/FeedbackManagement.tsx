"use client";

import { useEffect, useMemo, useState } from "react";
import { useNotifications } from "../NotificationProvider";
import { apiRequest } from "../../lib/api";
import styles from "./FeedbackManagement.module.css";

type FeedbackStatus = "Baru" | "Ditinjau" | "Diarsipkan";
type Feedback = {
  id: number;
  initials: string;
  name: string;
  date: string;
  rating: number;
  comment: string;
  product: string;
  status: FeedbackStatus;
};

const initialFeedback: Feedback[] = [];

type FeedbackDialog =
  | { type: "detail"; feedbackId: number }
  | { type: "delete"; feedbackId: number }
  | null;

function getStatusClass(status: FeedbackStatus) {
  if (status === "Baru") return styles.newStatus;
  if (status === "Diarsipkan") return styles.archivedStatus;
  return styles.reviewedStatus;
}

export default function FeedbackManagement() {
  const [feedback, setFeedback] = useState(initialFeedback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialog, setDialog] = useState<FeedbackDialog>(null);
  const { notify } = useNotifications();

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<Feedback[]>("/api/v1/admin/feedback", { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setFeedback(data); })
      .catch((reason: unknown) => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Data gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const filteredFeedback = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id");
    return feedback.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLocaleLowerCase("id").includes(query) ||
        item.product.toLocaleLowerCase("id").includes(query) ||
        item.comment.toLocaleLowerCase("id").includes(query);
      const matchesStatus =
        statusFilter === "Semua" || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [feedback, search, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredFeedback.length / pageSize));
  const pageFeedback = filteredFeedback.slice((page - 1) * pageSize, page * pageSize);
  const firstItem = filteredFeedback.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, filteredFeedback.length);
  const selectedFeedback = dialog
    ? feedback.find((item) => item.id === dialog.feedbackId)
    : undefined;
  const newCount = feedback.filter((item) => item.status === "Baru").length;

  function resetFilters() {
    setSearch("");
    setStatusFilter("Semua");
    setPage(1);
  }

  async function updateStatus(item: Feedback, status: FeedbackStatus) {
    try {
      const updated = await apiRequest<Feedback>(`/api/v1/admin/feedback/${item.id}`, { method: "PATCH", body: { status } });
      setFeedback((current) => current.map((entry) => entry.id === item.id ? updated : entry));
      notify(status === "Ditinjau" ? "Feedback ditandai ditinjau" : status === "Diarsipkan" ? "Feedback diarsipkan" : "Feedback diaktifkan kembali");
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Status feedback gagal diperbarui.";
      setError(message);
      notify(message, "error");
    }
  }

  async function deleteFeedback(item: Feedback) {
    try {
      await apiRequest<void>(`/api/v1/admin/feedback/${item.id}`, { method: "DELETE" });
      setFeedback((current) => current.filter((entry) => entry.id !== item.id));
      setDialog(null);
      setPage(1);
      notify("Feedback berhasil dihapus.");
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Feedback gagal dihapus.";
      setError(message);
      notify(message, "error");
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Suara Pelanggan</p>
        <h1>Kelola Feedback</h1>
        <p className={styles.subtitle}>{loading ? "Memuat feedback..." : `${newCount} feedback baru perlu ditinjau`}</p>
      </header>

      <section className={styles.panel} aria-label="Daftar feedback pelanggan">
        {error && <p role="alert" style={{ color: "#a44747", fontSize: 13 }}>{error}</p>}
        <div className={styles.filters}>
          <label className={styles.searchBox}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Cari pelanggan, produk, atau komentar..."
              value={search}
            />
          </label>
          <select
            aria-label="Filter status feedback"
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            value={statusFilter}
          >
            <option>Semua</option>
            <option>Baru</option>
            <option>Ditinjau</option>
            <option>Diarsipkan</option>
          </select>
          <button className={styles.resetButton} onClick={resetFilters} type="button">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M5.5 9a7 7 0 0 1 11.8-2L20 12M4 12l2.7 5a7 7 0 0 0 11.8-2" />
            </svg>
            Reset
          </button>
        </div>

        <div className={styles.feedbackList}>
          {pageFeedback.length > 0 ? pageFeedback.map((item) => (
            <button
              aria-label={`${item.name} ${item.date} ${item.rating.toFixed(1)} ${item.comment} ${item.product} ${item.status}`}
              className={styles.feedbackCard}
              key={item.id}
              onClick={() => setDialog({ type: "detail", feedbackId: item.id })}
              type="button"
            >
              <span className={styles.cardHeader}>
                <span className={styles.customer}>
                  <span className={styles.avatar}>{item.initials}</span>
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.date}</small>
                  </span>
                </span>
                <span aria-label={`${item.rating} dari 5 bintang`} className={styles.rating}>
                  ★ {item.rating.toFixed(1)}
                </span>
              </span>
              <span className={styles.comment}>“{item.comment}”</span>
              <span className={styles.cardFooter}>
                <span>{item.product}</span>
                <span className={`${styles.statusBadge} ${getStatusClass(item.status)}`}>
                  <i />
                  {item.status}
                </span>
              </span>
            </button>
          )) : (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-3.5-.8L4 20l1.2-3.5A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z" />
                </svg>
              </span>
              <strong>{loading ? "Memuat feedback" : "Feedback tidak ditemukan"}</strong>
              <span>{loading ? "Data diambil dari backend." : "Coba ubah kata kunci atau filter status."}</span>
            </div>
          )}
        </div>

        <div className={styles.pagination}>
          <span>Menampilkan {firstItem}–{lastItem} dari {filteredFeedback.length} data</span>
          <div className={styles.paginationControls}>
            <label>
              Tampilkan
              <select
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
                value={pageSize}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>
            <button
              aria-label="Halaman sebelumnya"
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              type="button"
            >
              ‹
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
              <button
                aria-current={page === pageNumber ? "page" : undefined}
                className={page === pageNumber ? styles.currentPage : ""}
                key={pageNumber}
                onClick={() => setPage(pageNumber)}
                type="button"
              >
                {pageNumber}
              </button>
            ))}
            <button
              aria-label="Halaman berikutnya"
              disabled={page === pageCount}
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              type="button"
            >
              ›
            </button>
          </div>
        </div>
      </section>

      {dialog?.type === "detail" && selectedFeedback && (
        <div className={styles.backdrop} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDialog(null);
        }}>
          <section aria-labelledby="feedback-detail-title" aria-modal="true" className={styles.detailDialog} role="dialog">
            <button aria-label="Tutup" className={styles.closeButton} onClick={() => setDialog(null)} type="button">×</button>
            <div className={styles.dialogHeader}>
              <span className={styles.dialogAvatar}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
                </svg>
              </span>
              <div>
                <p>Detail Feedback</p>
                <h2 id="feedback-detail-title">{selectedFeedback.name}</h2>
                <span>{selectedFeedback.date}</span>
              </div>
            </div>
            <div className={styles.dialogRating}>
              <span aria-hidden="true">{"★".repeat(selectedFeedback.rating)}{"☆".repeat(5 - selectedFeedback.rating)}</span>
              <strong>{selectedFeedback.rating.toFixed(1)}</strong>
            </div>
            <blockquote>“{selectedFeedback.comment}”</blockquote>
            <div className={styles.feedbackMeta}>
              <div><span>Produk terkait</span><strong>{selectedFeedback.product}</strong></div>
              <div>
                <span>Status feedback</span>
                <strong className={`${styles.statusBadge} ${getStatusClass(selectedFeedback.status)}`}>
                  <i />{selectedFeedback.status}
                </strong>
              </div>
            </div>
            <footer className={styles.dialogActions}>
              <button className={styles.deleteButton} onClick={() => setDialog({ type: "delete", feedbackId: selectedFeedback.id })} type="button">
                Hapus
              </button>
              <button
                className={styles.secondaryButton}
                onClick={() => updateStatus(selectedFeedback, selectedFeedback.status === "Diarsipkan" ? "Baru" : "Diarsipkan")}
                type="button"
              >
                {selectedFeedback.status === "Diarsipkan" ? "Aktifkan Kembali" : "Arsipkan"}
              </button>
              <button className={styles.primaryButton} onClick={() => updateStatus(selectedFeedback, "Ditinjau")} type="button">
                Tandai Ditinjau
              </button>
            </footer>
          </section>
        </div>
      )}

      {dialog?.type === "delete" && selectedFeedback && (
        <div className={styles.backdrop} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDialog(null);
        }}>
          <section aria-labelledby="delete-feedback-title" aria-modal="true" className={styles.confirmDialog} role="dialog">
            <button aria-label="Tutup" className={styles.closeButton} onClick={() => setDialog(null)} type="button">×</button>
            <span className={styles.deleteIcon} aria-hidden="true">!</span>
            <h2 id="delete-feedback-title">Hapus feedback?</h2>
            <p>Feedback dari {selectedFeedback.name} akan dihapus permanen dari backend.</p>
            <footer>
              <button className={styles.secondaryButton} onClick={() => setDialog({ type: "detail", feedbackId: selectedFeedback.id })} type="button">
                Batal
              </button>
              <button className={styles.deleteButton} onClick={() => deleteFeedback(selectedFeedback)} type="button">
                Ya, Hapus
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}

