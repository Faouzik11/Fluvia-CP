"use client";

import { useState } from "react";
import { useApiQuery } from "../../lib/use-api-query";
import sharedStyles from "./Shared.module.css";
import styles from "./ActivityMonitoring.module.css";
import { Modal, PageHeader } from "./Shared";

type Activity = {
  id: number;
  name: string;
  role: string;
  action: string;
  detail: string;
  category: string;
  date: string;
  time: string;
};
type ActivityResponse = {
  items: Array<{ id: number; name: string; role: string; category: string; action: string; targetId: string; targetName: string | null; occurredAt: string }>;
  total: number;
  actors: Array<{ id: string; name: string; role: string }>;
};

export function Monitoring() {
  const [person, setPerson] = useState("Semua");
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [selected, setSelected] = useState<Activity | null>(null);
  const params = new URLSearchParams({ q: query });
  if (person !== "Semua") params.set("actor", person);
  if (category !== "Semua") params.set("category", category);
  if (date) params.set("day", date);
  const { data, loading, error } = useApiQuery<ActivityResponse>(`/api/v1/superadmin/aktivitas?${params.toString()}`);
  const total = data?.total ?? 0;
  const actors = data?.actors ?? [];
  const items: Activity[] = (data?.items ?? []).map((item) => ({
    id: item.id, name: item.name, role: item.role === "superadmin" ? "Super Admin" : "Admin",
    action: item.action, detail: item.targetName || item.targetId || "—", category: item.category,
    date: new Date(item.occurredAt).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }),
    time: new Date(item.occurredAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
  }));

  const filtered = items.filter((activity) =>
    (category === "Semua" || activity.category === category) &&
    (!date || activity.date === date) &&
    `${activity.action} ${activity.detail}`.toLowerCase().includes(query.toLowerCase().trim()));

  return <section className={sharedStyles.page} aria-label="Monitoring Aktivitas">
    <PageHeader eyebrow="AUDIT SISTEM" title="Monitoring Aktivitas" description={`${total} catatan aktivitas tersimpan di backend.`} />
    <div className={sharedStyles.panel}>
      <div className={styles.activityFilters}>
        <select aria-label="Filter pengguna" value={person} onChange={(event) => setPerson(event.target.value)}><option>Semua</option>{actors.map((actor) => <option key={actor.id} value={actor.id}>{actor.name}</option>)}</select>
        <input aria-label="Cari jenis aktivitas" placeholder="Cari jenis aktivitas..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <select aria-label="Filter kategori aktivitas" value={category} onChange={(event) => setCategory(event.target.value)}>{["Semua", "Pesanan", "Akun Admin"].map((item) => <option key={item}>{item}</option>)}</select>
        <input aria-label="Tanggal aktivitas" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        <button className={sharedStyles.secondary} type="button" onClick={() => { setPerson("Semua"); setCategory("Semua"); setQuery(""); setDate(""); }}>Reset Filter</button>
      </div>
      {error && <p className={sharedStyles.error} role="alert">{error}</p>}
      <div className={styles.activityList}>{filtered.map((activity) => <button className={styles.activity} key={activity.id} type="button" onClick={() => setSelected(activity)}>
        <span className={styles.activityIcon}>◷</span><span className={styles.activityContent}><strong>{activity.name} <em>{activity.role}</em></strong><span>{activity.action}</span><small>{activity.detail}</small></span><span className={sharedStyles.badge}>{activity.category}</span><time dateTime={activity.date}>{activity.time}</time><span aria-hidden="true">⌕</span>
      </button>)}</div>
      {!filtered.length && <p className={sharedStyles.empty}>{loading ? "Memuat aktivitas..." : "Tidak ada aktivitas yang sesuai dengan filter."}</p>}
      <div className={sharedStyles.tableFooter}>Menampilkan {filtered.length} dari {total} data</div>
    </div>
    {selected && <Modal title="Detail Aktivitas" eyebrow="AUDIT SISTEM" close={() => setSelected(null)}>
      <dl className={sharedStyles.details}><div><dt>Pengguna</dt><dd>{selected.name} · {selected.role}</dd></div><div><dt>Aktivitas</dt><dd>{selected.action}</dd></div><div><dt>Keterangan</dt><dd>{selected.detail}</dd></div><div><dt>Kategori</dt><dd>{selected.category}</dd></div><div><dt>Waktu</dt><dd>{selected.time}</dd></div></dl>
      <div className={sharedStyles.dialogActions}><button className={sharedStyles.secondary} type="button" onClick={() => setSelected(null)}>Tutup</button></div>
    </Modal>}
  </section>;
}
