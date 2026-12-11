"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import styles from "./LoginScreen.module.css";

type AdminAccount = { role: "admin" | "superadmin" };

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setMessage("");
    try {
      const account = await apiRequest<AdminAccount>("/api/v1/auth/login", {
        method: "POST",
        body: { email: email.trim(), password },
      });
      router.replace(account.role === "superadmin" ? "/superadmin" : "/admin");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login gagal. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={`${styles.screen} admin-login-screen`}>
      <section className={styles.brandPanel} aria-label="Tentang Fluvia">
        <div className={styles.brand}>
          <div className={styles.brandMark} aria-hidden="true">
            F
          </div>
          <div>
            <div className={styles.brandName}>Fluvia</div>
            <div className={styles.brandTagline}>Barokah Farm</div>
          </div>
        </div>

        <div className={styles.brandCopy}>
          <p className={styles.brandEyebrow}>Sistem Informasi Fluvia</p>
          <h1>Kelola bisnis budidaya dengan lebih terarah.</h1>
          <p className={styles.brandDescription}>
            Pantau penjualan, pesanan, persediaan, dan aktivitas operasional
            dalam satu ruang kerja.
          </p>
        </div>

        <p className={styles.disclaimer}>
          Akses khusus pengelola FLUVIA dan Barokah Farm.
        </p>
      </section>

      <section className={styles.loginPanel} aria-label="Portal administrasi">
        <div className={styles.loginContent}>
          <p className={styles.formEyebrow}>Portal Administrasi</p>
          <h2 className={styles.title}>Masuk ke Fluvia</h2>
          <p className={styles.subtitle}>
            Masuk menggunakan akun Admin atau Super Admin yang sudah dibuat.
          </p>

          <form className={styles.form} onSubmit={handleSubmit}>
            <label className={styles.fieldLabel} htmlFor="email">
              Email
            </label>
            <input
              autoComplete="username"
              className={styles.emailInput}
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              value={email}
            />

            <label className={styles.fieldLabel} htmlFor="password">
              Password
            </label>
            <div className={styles.passwordField}>
              <input
                autoComplete="current-password"
                id="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan password"
                type={showPassword ? "text" : "password"}
                value={password}
              />
              <button
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className={styles.visibilityButton}
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? "Sembunyikan" : "Tampilkan"}
              </button>
            </div>

            <button className={styles.submitButton} disabled={submitting} type="submit">
              {submitting ? "Memeriksa akun..." : "Login"}
            </button>
            {message && (
              <p className={styles.formMessage} role="alert">
                {message}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
