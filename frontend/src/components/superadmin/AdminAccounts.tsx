"use client";

import { useState, type FormEvent } from "react";
import { apiRequest } from "../../lib/api";
import { useNotifications } from "../NotificationProvider";
import sharedStyles from "./Shared.module.css";
import styles from "./AdminAccounts.module.css";
import { Modal, PageHeader } from "./Shared";

export type AdminAccount = {
  id: string;
  name: string;
  email: string;
  active: boolean;
  created: string;
  lastLogin: string | null;
  hasPassword?: boolean;
};

export const initialAccounts: AdminAccount[] = [];

export function Accounts({ accounts, setAccounts }: { accounts: AdminAccount[]; setAccounts: (accounts: AdminAccount[]) => void }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Semua");
  const [selected, setSelected] = useState<AdminAccount | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: "", email: "", active: true, password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { notify } = useNotifications();
  const filtered = accounts.filter((account) =>
    `${account.name} ${account.email} ${account.active ? "aktif" : "nonaktif"}`.toLowerCase().includes(search.toLowerCase().trim())
    && (status === "Semua" || account.active === (status === "Aktif")));

  function openEditor(account?: AdminAccount) {
    setSelected(account ?? null);
    setDraft(account ? { name: account.name, email: account.email, active: account.active, password: "" } : { name: "", email: "", active: true, password: "" });
    setError("");
    setEditing(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    const email = draft.email.trim().toLowerCase();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Masukkan nama dan email yang valid.");
      return;
    }
    if ((!selected && draft.password.length < 12) || (draft.password && draft.password.length < 12)) {
      setError("Password awal atau pengganti minimal 12 karakter.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const body = { name, email, active: draft.active, ...(draft.password ? { password: draft.password } : {}) };
      const saved = await apiRequest<AdminAccount>(
        selected ? `/api/v1/superadmin/akun/${encodeURIComponent(selected.id)}` : "/api/v1/superadmin/akun",
        { method: selected ? "PUT" : "POST", body },
      );
      const account = { ...saved, lastLogin: saved.lastLogin ?? null };
      setAccounts(selected ? accounts.map((item) => item.id === account.id ? account : item) : [account, ...accounts]);
      setEditing(false);
      setSelected(null);
      notify(selected ? "Akun Admin berhasil diperbarui." : "Akun Admin berhasil dibuat.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Perubahan akun gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  return <section className={sharedStyles.page} aria-label="Kelola Akun Admin">
    <PageHeader eyebrow="AKSES & KEAMANAN" title="Kelola Akun Admin" description={`${accounts.filter((account) => account.active).length} akun aktif dari ${accounts.length} Admin · Data backend`} action={<button className={sharedStyles.primary} type="button" onClick={() => openEditor()}>＋ Tambah Admin</button>} />
    <div className={sharedStyles.panel}>
      <div className={sharedStyles.filters}>
        <input aria-label="Cari akun admin" placeholder="Cari nama, email, atau status..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Status akun" value={status} onChange={(event) => setStatus(event.target.value)}><option>Semua</option><option>Aktif</option><option>Nonaktif</option></select>
        <button className={sharedStyles.secondary} type="button" onClick={() => { setSearch(""); setStatus("Semua"); }}>↻ Reset</button>
      </div>
      <div className={sharedStyles.tableWrap}><table className={sharedStyles.table}><thead><tr>{["Nama Admin", "Email", "Status Akun", "Tanggal Dibuat", "Login Terakhir", "Status Password", "Aksi"].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead>
        <tbody>{filtered.map((account) => <tr key={account.id}>
          <td><span className={styles.person}><span className={styles.avatar}>{account.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><strong>{account.name}</strong></span></td>
          <td>{account.email}</td><td><span className={account.active ? sharedStyles.badge : styles.badgeMuted}>{account.active ? "Aktif" : "Nonaktif"}</span></td>
          <td>{new Date(account.created).toLocaleDateString("id-ID")}</td><td>{account.lastLogin ? new Date(account.lastLogin).toLocaleString("id-ID") : "Belum pernah"}</td><td>{account.hasPassword ? "Tersedia" : "Belum diatur"}</td><td><button className={styles.textButton} type="button" onClick={() => setSelected(account)}>◉ Detail</button></td>
        </tr>)}</tbody></table>
        {filtered.length === 0 && <p className={sharedStyles.empty}>Tidak ada akun yang sesuai dengan filter.</p>}
      </div>
      <div className={sharedStyles.tableFooter}>Menampilkan {filtered.length} dari {accounts.length} data</div>
    </div>
    {selected && !editing && <Modal title={selected.name} eyebrow="DETAIL AKUN ADMIN" close={() => setSelected(null)}>
      <p className={styles.dialogDescription}>{selected.email}</p>
      <dl className={sharedStyles.details}><div><dt>Status akun</dt><dd>{selected.active ? "Aktif" : "Nonaktif"}</dd></div><div><dt>Tanggal dibuat</dt><dd>{new Date(selected.created).toLocaleString("id-ID")}</dd></div><div><dt>Login terakhir</dt><dd>{selected.lastLogin ? new Date(selected.lastLogin).toLocaleString("id-ID") : "Belum pernah"}</dd></div><div><dt>Role</dt><dd>Admin</dd></div><div><dt>Status password</dt><dd>{selected.hasPassword ? "Tersedia" : "Belum diatur"}</dd></div></dl>
      <div className={sharedStyles.dialogActions}><button type="button" className={sharedStyles.secondary} onClick={() => setSelected(null)}>Tutup</button><button type="button" className={sharedStyles.primary} onClick={() => openEditor(selected)}>Edit Admin</button></div>
    </Modal>}
    {editing && <Modal title={selected ? "Edit Admin" : "Akun Admin Baru"} eyebrow={selected ? "EDIT ADMIN" : "TAMBAH ADMIN"} close={() => { setEditing(false); setSelected(null); }}>
      <p className={styles.dialogDescription}>{selected ? "Perubahan akun disimpan ke sistem. Password baru bersifat opsional." : "Akun ini dapat digunakan untuk login setelah dibuat."}</p>
      <form className={sharedStyles.form} onSubmit={save}>
        <label>Nama lengkap *<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required /></label>
        <label>Email *<input type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} required /></label>
        <label>{selected ? "Password baru (opsional)" : "Password awal *"}<input type="password" autoComplete="new-password" minLength={12} value={draft.password} onChange={(event) => setDraft({ ...draft, password: event.target.value })} required={!selected} /></label>
        <label>Status akun<select value={draft.active ? "Aktif" : "Nonaktif"} onChange={(event) => setDraft({ ...draft, active: event.target.value === "Aktif" })}><option>Aktif</option><option>Nonaktif</option></select></label>
        {error && <p className={sharedStyles.error} role="alert">{error}</p>}
        <div className={sharedStyles.dialogActions}><button type="button" className={sharedStyles.secondary} onClick={() => { setEditing(false); setSelected(null); }}>Batal</button><button className={sharedStyles.primary} type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan Admin"}</button></div>
      </form>
    </Modal>}
  </section>;
}
