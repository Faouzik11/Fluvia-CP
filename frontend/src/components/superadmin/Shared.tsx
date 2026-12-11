import type { ReactNode } from "react";
import sharedStyles from "./Shared.module.css";

export type ToolIconName = "settings" | "alert" | "box" | "user" | "edit" | "check" | "clock" | "plus";

export function ToolIcon({ name }: { name: ToolIconName }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {name === "settings" && <><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
    {name === "alert" && <><path d="M12 9v4M12 17h.01" /><path d="M10 3 2 18h20L14 3a2 2 0 0 0-4 0z" /></>}
    {name === "box" && <><path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></>}
    {name === "user" && <><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" /><path d="M4 21a8 8 0 0 1 16 0" /></>}
    {name === "edit" && <path d="M4 20l4-1 11-11a2 2 0 0 0-3-3L5 16z" />}
    {name === "check" && <path d="m5 12 4 4L19 6" />}
    {name === "clock" && <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>}
    {name === "plus" && <path d="M12 5v14M5 12h14" />}
  </svg>;
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <header className={sharedStyles.pageHeader}><div><p className={sharedStyles.eyebrow}>{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action}</header>;
}

export function Modal({ title, eyebrow, children, close, settings = false }: { title: string; eyebrow: string; children: ReactNode; close: () => void; settings?: boolean }) {
  return <div className={sharedStyles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section className={`${sharedStyles.dialog} ${settings ? sharedStyles.settingsDialog : ""}`} role="dialog" aria-modal="true" aria-labelledby="superadmin-dialog-title">
      <button className={sharedStyles.close} type="button" onClick={close} aria-label="Tutup">×</button>
      {settings ? <div className={sharedStyles.settingsDialogHeading}><span><ToolIcon name="settings" /></span><div><p className={sharedStyles.eyebrow}>{eyebrow}</p><h2 id="superadmin-dialog-title">{title}</h2></div></div> : <><p className={sharedStyles.eyebrow}>{eyebrow}</p><h2 id="superadmin-dialog-title">{title}</h2></>}
      {children}
    </section>
  </div>;
}
