"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import styles from "./NotificationProvider.module.css";

type NotificationKind = "success" | "error" | "info";

type Toast = {
  id: number;
  kind: NotificationKind;
  message: string;
};

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
};

type Notifications = {
  notify: (message: string, kind?: NotificationKind) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
};

const NotificationContext = createContext<Notifications | null>(null);

function NotificationIcon({ kind }: { kind: NotificationKind }) {
  if (kind === "success") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>;
  }
  if (kind === "error") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5m0 3h.01M10.3 4.9 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></svg>;
}

function ToastItem({ toast, dismiss }: { toast: Toast; dismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(toast.id), 5000);
    return () => window.clearTimeout(timer);
  }, [dismiss, toast.id]);

  return (
    <div className={`${styles.toast} ${styles[toast.kind]}`} role={toast.kind === "error" ? "alert" : "status"}>
      <span className={styles.toastIcon}><NotificationIcon kind={toast.kind} /></span>
      <p>{toast.message}</p>
      <button type="button" aria-label="Tutup notifikasi" onClick={() => dismiss(toast.id)}>×</button>
    </div>
  );
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions | null>(null);
  const nextId = useRef(0);
  const confirmResolver = useRef<((accepted: boolean) => void) | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  const notify = useCallback((message: string, kind: NotificationKind = "success") => {
    const id = ++nextId.current;
    setToasts((current) => [...current.slice(-3), { id, kind, message }]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    confirmResolver.current = resolve;
    setConfirmOptions(options);
  }), []);

  const finishConfirm = useCallback((accepted: boolean) => {
    confirmResolver.current?.(accepted);
    confirmResolver.current = null;
    setConfirmOptions(null);
    window.requestAnimationFrame(() => returnFocus.current?.focus());
  }, []);

  useEffect(() => {
    if (!confirmOptions) return;
    cancelRef.current?.focus();
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        finishConfirm(false);
      } else if (event.key === "Tab" && dialogRef.current) {
        const focusable = [cancelRef.current, confirmRef.current].filter(
          (element): element is HTMLButtonElement => element !== null,
        );
        if (!dialogRef.current.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? focusable[focusable.length - 1] : focusable[0])?.focus();
        } else if (event.shiftKey && document.activeElement === focusable[0]) {
          event.preventDefault();
          focusable[focusable.length - 1]?.focus();
        } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
          event.preventDefault();
          focusable[0]?.focus();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmOptions, finishConfirm]);

  return (
    <NotificationContext.Provider value={{ notify, confirm }}>
      {children}
      <div className={styles.toastViewport} aria-label="Notifikasi" aria-live="polite">
        {toasts.map((toast) => <ToastItem key={toast.id} toast={toast} dismiss={dismiss} />)}
      </div>
      {confirmOptions && (
        <div
          className={styles.backdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) finishConfirm(false);
          }}
        >
          <section
            ref={dialogRef}
            className={`${styles.confirmDialog} ${confirmOptions.destructive ? styles.destructiveConfirm : ""}`}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="notification-confirm-title"
            aria-describedby="notification-confirm-message"
          >
            <span className={styles.confirmIcon} aria-hidden="true"><NotificationIcon kind={confirmOptions.destructive ? "error" : "info"} /></span>
            <h2 id="notification-confirm-title">{confirmOptions.title}</h2>
            <p id="notification-confirm-message">{confirmOptions.message}</p>
            <div className={styles.confirmActions}>
              <button ref={cancelRef} className={styles.cancelButton} type="button" onClick={() => finishConfirm(false)}>
                {confirmOptions.cancelLabel ?? "Batal"}
              </button>
              <button
                ref={confirmRef}
                className={confirmOptions.destructive ? styles.destructiveButton : styles.confirmButton}
                type="button"
                onClick={() => finishConfirm(true)}
              >
                {confirmOptions.confirmLabel ?? "Lanjutkan"}
              </button>
            </div>
          </section>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const notifications = useContext(NotificationContext);
  if (!notifications) throw new Error("useNotifications must be used within NotificationProvider.");
  return notifications;
}
