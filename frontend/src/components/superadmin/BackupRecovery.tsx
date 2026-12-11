"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";
import { useNotifications } from "../NotificationProvider";
import sharedStyles from "./Shared.module.css";
import styles from "./BackupRecovery.module.css";
import { Modal, PageHeader, ToolIcon, type ToolIconName } from "./Shared";

type BackupRecord = { id: string; filename: string; bytes: number; createdAt: string };
type RestoreCheck = { integrity: string; counts: Record<string, number>; order: { nomor: string; total: number; verifiedAmount: number; status: string } | null };

function readableSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function Backup() {
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [check, setCheck] = useState<RestoreCheck | null>(null);
  const { notify } = useNotifications();

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<BackupRecord[]>("/api/v1/superadmin/backup", { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setBackups(data); })
      .catch((reason: unknown) => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Data gagal dimuat."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function createBackup() {
    setBusy(true);
    setError("");
    try {
      const backup = await apiRequest<BackupRecord>("/api/v1/superadmin/backup", { method: "POST" });
      setBackups((current) => [backup, ...current.filter((item) => item.id !== backup.id)]);
      notify("Backup berhasil dibuat.");
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Backup gagal dibuat.";
      setError(message);
      notify(message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function testBackup(backup: BackupRecord) {
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest<RestoreCheck>(`/api/v1/superadmin/backup/${backup.id}/uji`, { method: "POST", body: { nomor: "" } });
      setCheck(result);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Uji pemulihan gagal.";
      setError(message);
      notify(message, "error");
    } finally {
      setBusy(false);
    }
  }

  const latest = backups[0];
  const stats: { icon: ToolIconName; label: string; value: string }[] = [
    { icon: "check", label: "Status backup terakhir", value: latest ? "Tersedia" : "Belum ada backup" },
    { icon: "clock", label: "Tanggal backup terakhir", value: latest ? new Date(latest.createdAt).toLocaleString("id-ID") : "—" },
    { icon: "box", label: "Jenis backup", value: latest ? (latest.filename.endsWith(".dump") ? "PostgreSQL" : "SQLite") : "—" },
  ];

  return <section className={sharedStyles.page} aria-label="Backup dan Pemulihan">
    <PageHeader eyebrow="PERLINDUNGAN DATA" title="Backup & Pemulihan" description="Buat salinan database, unduh, dan uji integritasnya sebelum dipakai untuk pemulihan." action={<button className={`${sharedStyles.primary} ${styles.backupButton}`} type="button" onClick={() => void createBackup()} disabled={busy}><ToolIcon name="plus" /> {busy ? "Memproses..." : "Buat Backup"}</button>} />
    <div className={styles.backupStats}>{stats.map(({ icon, label, value }) => <div className={styles.backupStat} key={label}><span className={sharedStyles.toolIcon}><ToolIcon name={icon} /></span><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
    <div className={`${sharedStyles.panel} ${sharedStyles.backupPanel}`}><div className={sharedStyles.panelHeading}><h2>Riwayat Backup</h2><p>{backups.length} salinan tersimpan di backend</p></div>
      {error && <p className={sharedStyles.error} role="alert">{error}</p>}
      <div className={sharedStyles.tableWrap}><table className={sharedStyles.table}><thead><tr>{["ID Backup", "Tanggal", "Jenis", "Ukuran", "Status", "Aksi"].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>
        {backups.map((backup) => <tr key={backup.id}><td>{backup.id}</td><td>{new Date(backup.createdAt).toLocaleString("id-ID")}</td><td>{backup.filename.endsWith(".dump") ? "PostgreSQL" : "SQLite"}</td><td>{readableSize(backup.bytes)}</td><td><span className={sharedStyles.badge}>Tersedia</span></td><td><div className={styles.backupActions}><button className={sharedStyles.secondary} type="button" disabled={busy} onClick={() => void testBackup(backup)}>Uji</button><a className={sharedStyles.secondary} href={`/api/v1/superadmin/backup/${backup.id}/unduh`} download>Unduh</a></div></td></tr>)}
        {!backups.length && <tr><td className={sharedStyles.backupEmpty} colSpan={6}>{loading ? "Memuat riwayat backup…" : "Belum ada riwayat backup."}</td></tr>}
      </tbody></table></div>
    </div>
    {check && <Modal title="Hasil Uji Backup" eyebrow="PEMERIKSAAN INTEGRITAS" close={() => setCheck(null)}>
      <p>Integritas: <strong>{check.integrity}</strong></p>
      <dl className={sharedStyles.details}>{Object.entries(check.counts).map(([table, count]) => <div key={table}><dt>{table}</dt><dd>{count.toLocaleString("id-ID")} baris</dd></div>)}</dl>
      <p>Pengujian ini memverifikasi salinan dan skema database; pemulihan database aktif tetap dilakukan oleh prosedur operasional backend.</p>
      <div className={sharedStyles.dialogActions}><button className={sharedStyles.primary} type="button" onClick={() => setCheck(null)}>Tutup</button></div>
    </Modal>}
  </section>;
}
