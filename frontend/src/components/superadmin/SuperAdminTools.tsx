"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../lib/api";
import { useNotifications } from "../NotificationProvider";
import { Accounts, initialAccounts, type AdminAccount } from "./AdminAccounts";
import { Monitoring } from "./ActivityMonitoring";
import { SystemSettings, initialSettings } from "./SystemSettings";
import { Backup } from "./BackupRecovery";

export default function SuperAdminTools({ activeMenu }: { activeMenu: string }) {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [settings, setSettings] = useState(initialSettings);
  const { notify } = useNotifications();

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<AdminAccount[]>("/api/v1/superadmin/akun"),
      apiRequest<Partial<typeof initialSettings>>("/api/v1/superadmin/pengaturan"),
      apiRequest<{ minimumStock: number }>("/api/v1/admin/pengaturan/stok"),
    ]).then(([loadedAccounts, loadedSettings, stockSettings]) => {
      if (!active) return;
      setAccounts(loadedAccounts.map((account) => ({ ...account, lastLogin: account.lastLogin ?? null })));
      setSettings({ ...initialSettings, ...loadedSettings, minimumStock: stockSettings.minimumStock });
    }).catch((reason: unknown) => {
      if (active) notify(reason instanceof Error ? reason.message : "Data Superadmin gagal dimuat.", "error");
    });
    return () => { active = false; };
  }, [notify]);

  if (activeMenu === "Kelola Akun Admin") return <Accounts accounts={accounts} setAccounts={setAccounts} />;
  if (activeMenu === "Monitoring Aktivitas") return <Monitoring />;
  if (activeMenu === "Pengaturan Sistem") return <SystemSettings settings={settings} setSettings={setSettings} />;
  if (activeMenu === "Backup & Pemulihan") return <Backup />;
  return null;
}
