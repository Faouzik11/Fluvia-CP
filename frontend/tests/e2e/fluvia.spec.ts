import { test, expect, type Page } from "@playwright/test";

async function login(page: Page, role = "admin") {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(`${role}@test.local`);
  await page.getByLabel("Password", { exact: true }).fill("Test-only-password-12345");
  await page.getByRole("button", { name: "Login", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/${role}$`));
  await expect(page.getByRole("button", { name: "Dashboard BI", exact: true })).toBeVisible();
}

async function openOrders(page: Page) {
  await page.getByRole("button", { name: /^Kelola Pesanan/ }).click();
  await expect(page.getByPlaceholder("Cari nomor, pelanggan, atau produk...")).toBeVisible();
}

async function createOrder(page: Page, paymentMethod = "dp") {
  const response = await page.request.post("/api/v1/pesanan", { data: {
    requestId: crypto.randomUUID(), paymentMethod,
    customer: { nama: `Uji Browser ${Date.now()}`, whatsapp: "081234567890", alamat: "Alamat pengujian", kota: "Tasikmalaya", provinsi: "Jawa Barat", area: "Pulau Jawa" },
    items: [{ id: "bibit-patin-3-5-inci", qty: 20000, harga: 90 }],
  } });
  expect(response.status()).toBe(201);
  return await response.json() as { nomor: string };
}

test("halaman publik desktop dan ponsel tanpa error atau overflow", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const route of ["/", "/produk", "/produk/bibit-patin-3-5-inci", "/faq", "/pesanan", "/feedback", "/pusat-pelanggan"]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.getByText("Application error", { exact: false })).toHaveCount(0);
  }
  await page.goto("/produk");
  await page.screenshot({ path: "test-results/catalog-desktop.png", fullPage: true });
  await page.goto("/pusat-pelanggan");
  await page.screenshot({ path: "test-results/customer-dashboard.png", fullPage: true });
  await page.goto("/");
  await page.screenshot({ path: "test-results/home-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/", "/produk", "/pesanan", "/login"]) {
    await page.goto(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), route).toBeTruthy();
  }
  await page.goto("/produk");
  await page.screenshot({ path: "test-results/products-mobile.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("checkout DP dari katalog sampai konfirmasi dan pencarian status", async ({ page }) => {
  await page.goto("/produk");
  await page.getByRole("button", { name: "Tambah Bibit Patin 3/5 Inci ke keranjang", exact: true }).click();
  await page.goto("/checkout");
  await page.getByLabel("Nama lengkap", { exact: true }).fill("Pelanggan Browser");
  await page.getByLabel("Nomor WhatsApp", { exact: true }).fill("081234567890");
  await page.getByLabel("Alamat lengkap", { exact: true }).fill("Alamat pengujian browser");
  await page.getByLabel("Kota / Kabupaten", { exact: true }).fill("Tasikmalaya");
  await page.getByLabel("Provinsi", { exact: true }).fill("Jawa Barat");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "checkout mobile").toBeTruthy();
  await page.screenshot({ path: "test-results/checkout.png", fullPage: true });
  await page.getByRole("button", { name: "Buat Pesanan →", exact: true }).click();
  await expect(page).toHaveURL(/\/konfirmasi\?order=/);
  await expect(page.getByText("PESANAN BERHASIL DIBUAT", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "confirmation mobile").toBeTruthy();
  const number = new URL(page.url()).searchParams.get("order")!;
  await expect(page.getByText("DP 50%", { exact: true })).toBeVisible();
  const waLink = page.locator('a[href^="https://wa.me/6282249741795?text="]');
  await expect(waLink).toHaveCount(1);
  expect(decodeURIComponent(await waLink.getAttribute("href") ?? "")).toContain(number);
  await page.goto("/pesanan");
  await page.getByLabel("Nomor pesanan", { exact: true }).fill(number);
  await page.getByLabel("Nomor WhatsApp", { exact: true }).fill("081234567890");
  await page.getByRole("button", { name: "Cek Status", exact: true }).click();
  await expect(page.getByText(number, { exact: false }).first()).toBeVisible();
});

test("Admin memverifikasi DP, pelunasan, lalu menyelesaikan pesanan", async ({ page }) => {
  const { nomor } = await createOrder(page);
  await login(page);
  await openOrders(page);
  await page.getByPlaceholder("Cari nomor, pelanggan, atau produk...").fill(nomor);
  const row = page.getByRole("row").filter({ hasText: nomor });
  await row.getByText("Detail pengiriman", { exact: true }).click();
  await expect(row.getByText("Alamat pengujian", { exact: true })).toBeVisible();
  await row.getByRole("button", { name: "Konfirmasi", exact: true }).click();
  await expect(row.getByText("Menunggu Pembayaran", { exact: true })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept("900000"));
  await row.getByRole("button", { name: "Verifikasi", exact: true }).click();
  await expect(row.getByText("Pembayaran Diverifikasi", { exact: true })).toBeVisible();
  await row.getByRole("button", { name: "Mulai Proses", exact: true }).click();
  await expect(row.getByRole("button", { name: "Siap Dikirim", exact: true })).toBeDisabled();
  page.once("dialog", (dialog) => dialog.accept("1800000"));
  await row.getByRole("button", { name: "Verifikasi Pelunasan", exact: true }).click();
  await expect(row.getByRole("button", { name: "Siap Dikirim", exact: true })).toBeEnabled();
  await row.getByRole("button", { name: "Siap Dikirim", exact: true }).click();
  await row.getByRole("button", { name: "Selesaikan", exact: true }).click();
  await expect(row.getByText("Selesai", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Laporan Penjualan", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Laporan Penjualan", exact: true })).toBeVisible();
  await page.screenshot({ path: "test-results/sales-report.png", fullPage: true });
});

test("Super Admin dilarang memverifikasi pembayaran dan dapat menguji backup", async ({ page }) => {
  const { nomor } = await createOrder(page, "lunas");
  await login(page, "superadmin");
  await openOrders(page);
  await page.getByPlaceholder("Cari nomor, pelanggan, atau produk...").fill(nomor);
  const row = page.getByRole("row").filter({ hasText: nomor });
  await row.getByRole("button", { name: "Konfirmasi", exact: true }).click();
  await expect(row.getByText("Menunggu Pembayaran", { exact: true })).toBeVisible();
  await expect(row.getByRole("button", { name: /^Verifikasi/ })).toHaveCount(0);
  const forbidden = await page.request.patch(`/api/v1/admin/pesanan/${nomor}`, { data: {
    aksi: "verifikasi", statusAwal: "menunggu_pembayaran", nominalAwal: 0, totalTerverifikasi: 1_800_000,
  } });
  expect(forbidden.status()).toBe(403);
  await page.getByRole("button", { name: "Backup & Pemulihan", exact: true }).click();
  await page.getByRole("button", { name: /Buat Backup/ }).click();
  const backupRow = page.getByRole("row").filter({ has: page.getByRole("button", { name: "Uji", exact: true }) }).first();
  await backupRow.getByRole("button", { name: "Uji", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Integritas: ok");
  await page.getByRole("dialog").getByRole("button", { name: "Tutup", exact: true }).last().click();
  const download = page.waitForEvent("download");
  await backupRow.getByRole("link", { name: "Unduh", exact: true }).click();
  expect((await download).suggestedFilename()).toMatch(/^fluvia-.+\.sqlite3$/);
});

test("semua menu pengelolaan dapat dimuat tanpa error JavaScript", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await login(page, "superadmin");
  for (const name of ["Kelola Produk", "Kelola Feedback", "Kelola Konten", "Laporan Penjualan", "Kelola Akun Admin", "Monitoring Aktivitas", "Pengaturan Sistem", "Informasi", "Dashboard BI"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.getByText(/Permintaan gagal|gagal dimuat/i)).toHaveCount(0);
    if (name === "Kelola Konten") await page.screenshot({ path: "test-results/content-management.png", fullPage: true });
  }
  await page.screenshot({ path: "test-results/superadmin-dashboard.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("keranjang yang rusak di browser tidak menjatuhkan halaman", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => localStorage.setItem("fluvia-cart-v1", JSON.stringify([null, { id: "invalid", qty: -1 }, "invalid"])));
  await page.goto("/keranjang");
  await expect(page.getByRole("heading", { name: "Keranjang masih kosong", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
