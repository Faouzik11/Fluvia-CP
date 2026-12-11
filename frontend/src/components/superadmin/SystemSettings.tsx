import { useState, type FormEvent } from "react";
import { apiRequest } from "../../lib/api";
import { useNotifications } from "../NotificationProvider";
import sharedStyles from "./Shared.module.css";
import styles from "./SystemSettings.module.css";
import { Modal, PageHeader, ToolIcon, type ToolIconName } from "./Shared";

export type Settings = {
  system: string;
  business: string;
  notifications: boolean;
  stockAlert: boolean;
  minimumStock: number;
  email: string;
  whatsapp: string;
  address: string;
  passwordPolicy: boolean;
  passwordInterval: number;
  passwordReminder: boolean;
  forcePasswordChange: boolean;
};

export const initialSettings: Settings = {
  system: "Fluvia", business: "Barokah Farm", notifications: true, stockAlert: true,
  minimumStock: 10, email: "", whatsapp: "6282249741795", address: "Jl. KH Abdul Rozak, Kp. Pedurenan, RT 03/RW 11, Kel. Jatiluhur, Kec. Jatiasih, Kota Bekasi",
  passwordPolicy: false, passwordInterval: 90, passwordReminder: true, forcePasswordChange: true,
};

type SettingsTitle = "Profil Sistem" | "Pengaturan Notifikasi" | "Batas Minimum Stok" | "Informasi Umum" | "Keamanan & Kebijakan Password";

function SettingToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <div className={styles.toggleRow}>
    <div><strong>{label}</strong><small>Notifikasi {checked ? "akan ditampilkan" : "tidak ditampilkan"}</small></div>
    <button type="button" role="switch" aria-label={label} aria-checked={checked} className={checked ? styles.toggleOn : ""} onClick={() => onChange(!checked)}><i /></button>
  </div>;
}

export function SystemSettings({ settings, setSettings }: { settings: Settings; setSettings: (settings: Settings) => void }) {
  const [selected, setSelected] = useState<SettingsTitle | null>(null);
  const [draft, setDraft] = useState(settings);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { notify } = useNotifications();
  const enabled = (value: boolean) => value ? "Aktif" : "Nonaktif";
  const cards: { title: SettingsTitle; description: string; icon: ToolIconName; rows: [string, string][] }[] = [
    { title: "Profil Sistem", description: "Nama sistem dan identitas mitra", icon: "settings", rows: [["Nama sistem", settings.system], ["Nama usaha", settings.business]] },
    { title: "Pengaturan Notifikasi", description: "Preferensi notifikasi operasional", icon: "alert", rows: [["Notifikasi umum", enabled(settings.notifications)], ["Peringatan stok", enabled(settings.stockAlert)]] },
    { title: "Batas Minimum Stok", description: "Nilai default produk baru", icon: "box", rows: [["Batas default", `${settings.minimumStock} unit`], ["Peringatan", enabled(settings.stockAlert)]] },
    { title: "Informasi Umum", description: "Kontak dan alamat usaha", icon: "user", rows: [["Email", settings.email], ["WhatsApp", settings.whatsapp]] },
    { title: "Keamanan & Kebijakan Password", description: "Pergantian password berkala untuk akun Admin", icon: "settings", rows: [["Pergantian berkala", enabled(settings.passwordPolicy)], ["Interval", settings.passwordPolicy ? `${settings.passwordInterval} hari` : "Tidak berlaku"], ["Pengingat", enabled(settings.passwordReminder)]] },
  ];

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    if (!draft.system.trim() || !draft.business.trim() || (draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) || !draft.whatsapp.trim() || !Number.isInteger(draft.minimumStock) || draft.minimumStock < 0 || !Number.isInteger(draft.passwordInterval) || draft.passwordInterval < 1) {
      setError("Periksa kembali data yang wajib diisi dan nilai pengaturan.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (selected === "Batas Minimum Stok") {
        const updated = await apiRequest<{ minimumStock: number }>("/api/v1/admin/pengaturan/stok", { method: "PUT", body: { minimumStock: draft.minimumStock } });
        setSettings({ ...settings, ...draft, minimumStock: updated.minimumStock });
      } else {
        const updated = await apiRequest<Settings>("/api/v1/superadmin/pengaturan", { method: "PUT", body: { section: selected, settings: draft } });
        setSettings({ ...settings, ...updated });
      }
      setSelected(null);
      notify("Pengaturan berhasil disimpan ke backend.");
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Pengaturan gagal disimpan.";
      setError(message);
      notify(message, "error");
    } finally {
      setSaving(false);
    }
  }

  return <section className={sharedStyles.page} aria-label="Pengaturan Sistem">
    <PageHeader eyebrow="KONFIGURASI SISTEM" title="Pengaturan Sistem" description="Pengaturan akun, notifikasi, kontak usaha, dan batas stok tersimpan di backend." />
    <div className={styles.settingsGrid}>{cards.map((card) => <section className={styles.settingsCard} key={card.title}>
      <div className={styles.settingsHeading}><span className={sharedStyles.toolIcon}><ToolIcon name={card.icon} /></span><div><h2>{card.title}</h2><p>{card.description}</p></div><button type="button" className={styles.settingsEdit} onClick={() => { setDraft(settings); setError(""); setSelected(card.title); }}><ToolIcon name="edit" /> Ubah</button></div>
      <dl className={styles.settingsRows}>{card.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>)}</div>
    {selected && <Modal title={selected} eyebrow="UBAH PENGATURAN" close={() => setSelected(null)} settings>
      <form className={`${sharedStyles.form} ${sharedStyles.settingsForm}`} onSubmit={save}>
        {selected === "Profil Sistem" && <><label>Nama sistem *<input required value={draft.system} onChange={(event) => setDraft({ ...draft, system: event.target.value })} /></label><label>Nama usaha / mitra *<input required value={draft.business} onChange={(event) => setDraft({ ...draft, business: event.target.value })} /></label></>}
        {selected === "Pengaturan Notifikasi" && <><SettingToggle label="Notifikasi umum" checked={draft.notifications} onChange={(value) => setDraft({ ...draft, notifications: value })} /><SettingToggle label="Peringatan stok menipis" checked={draft.stockAlert} onChange={(value) => setDraft({ ...draft, stockAlert: value })} /></>}
        {selected === "Batas Minimum Stok" && <label>Batas minimum stok default *<input type="number" min="0" required value={draft.minimumStock} onChange={(event) => setDraft({ ...draft, minimumStock: event.target.valueAsNumber })} /></label>}
        {selected === "Informasi Umum" && <><label>Email (opsional)<input type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} /></label><label>WhatsApp *<input required value={draft.whatsapp} onChange={(event) => setDraft({ ...draft, whatsapp: event.target.value })} /></label><label>Alamat<textarea value={draft.address} onChange={(event) => setDraft({ ...draft, address: event.target.value })} /></label></>}
        {selected === "Keamanan & Kebijakan Password" && <><SettingToggle label="Pergantian Password Berkala" checked={draft.passwordPolicy} onChange={(value) => setDraft({ ...draft, passwordPolicy: value })} />{draft.passwordPolicy && <><label>Interval pergantian<select value={draft.passwordInterval} onChange={(event) => setDraft({ ...draft, passwordInterval: Number(event.target.value) })}>{[30, 60, 90, 120].map((days) => <option key={days} value={days}>{days} hari</option>)}</select></label><SettingToggle label="Pengingat Sebelum Kedaluwarsa" checked={draft.passwordReminder} onChange={(value) => setDraft({ ...draft, passwordReminder: value })} /><p className={styles.inlineWarning}>Pengingat ditampilkan di dashboard Admin saat password akan kedaluwarsa dalam 7 hari atau kurang. Pengiriman email belum tersedia.</p><SettingToggle label="Paksa Ganti Password Saat Kedaluwarsa" checked={draft.forcePasswordChange} onChange={(value) => setDraft({ ...draft, forcePasswordChange: value })} /></>}</>}
        {error && <p className={sharedStyles.error} role="alert">{error}</p>}
        <div className={sharedStyles.dialogActions}><button type="button" className={sharedStyles.secondary} onClick={() => setSelected(null)} disabled={saving}>Batal</button><button className={sharedStyles.primary} type="submit" disabled={saving}>{saving ? "Menyimpan…" : "Simpan Pengaturan"}</button></div>
      </form>
    </Modal>}
  </section>;
}
