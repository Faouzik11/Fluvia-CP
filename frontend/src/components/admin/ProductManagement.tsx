"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { KategoriProduk } from "../../lib/types";
import { apiRequest } from "../../lib/api";
import { useNotifications } from "../NotificationProvider";
import styles from "./ProductManagement.module.css";

type Category = KategoriProduk;
type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  stock: number;
  unit: string;
  minimum: number | null;
  lastUpdated: string;
  active: boolean;
  minOrder: number;
  step: number;
  revision: number;
  imageUrl?: string;
  description?: string;
};
type ProductForm = Omit<Product, "id" | "lastUpdated"> & {
  name: string;
  description: string;
};
type ProductDialog = {
  mode: "create" | "edit" | "detail";
  productId?: string;
} | null;

const categories: Category[] = ["Bibit", "Pakan", "Vitamin", "Obat Ikan"];

const blankForm: ProductForm = {
  name: "",
  category: "Bibit",
  price: 0,
  stock: 0,
  unit: "ekor",
  minimum: 10,
  active: true,
  minOrder: 1,
  step: 1,
  revision: 0,
  description: "",
};

function formatPrice(value: number) {
  return `Rp${new Intl.NumberFormat("id-ID").format(value)}`;
}

function getStockCondition(product: Product) {
  if (product.stock === 0) {
    return { label: "Stok Habis", className: styles.outOfStock };
  }
  if (product.minimum === null) {
    return { label: "Batas stok belum diatur", className: styles.unknownStock };
  }
  if (product.stock < product.minimum) {
    return { label: "Stok Menipis", className: styles.lowStock };
  }
  return { label: "Stok Aman", className: styles.stockSafe };
}

export default function ProductManagement() {
  const { notify } = useNotifications();
  const [products, setProducts] = useState<Product[]>([]);
  const [history, setHistory] = useState<Array<{ id: number; dibuat: string; nama: string; sebelum: number; sesudah: number; jenis: string; catatan: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialog, setDialog] = useState<ProductDialog>(null);
  const [form, setForm] = useState<ProductForm>(blankForm);
  const [imageName, setImageName] = useState("");
  const [imageError, setImageError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const loadProducts = useCallback(async () => {
    try {
      const [catalog, changes] = await Promise.all([
        apiRequest<Product[]>("/api/v1/admin/produk"),
        apiRequest<Array<{ id: number; dibuat: string; nama: string; sebelum: number; sesudah: number; jenis: string; catatan: string }>>("/api/v1/admin/produk/riwayat"),
      ]);
      setProducts(catalog);
      setHistory(changes);
    } catch (reason) {
      setServerError(reason instanceof Error ? reason.message : "Katalog gagal dimuat dari backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiRequest<Product[]>("/api/v1/admin/produk", { signal: controller.signal }),
      apiRequest<Array<{ id: number; dibuat: string; nama: string; sebelum: number; sesudah: number; jenis: string; catatan: string }>>("/api/v1/admin/produk/riwayat", { signal: controller.signal }),
    ]).then(([catalog, changes]) => {
      if (!controller.signal.aborted) { setProducts(catalog); setHistory(changes); }
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) setServerError(reason instanceof Error ? reason.message : "Katalog gagal dimuat.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("id");
    return products.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLocaleLowerCase("id").includes(normalizedSearch) ||
        product.category.toLocaleLowerCase("id").includes(normalizedSearch);
      const matchesCategory =
        categoryFilter === "Semua" || product.category === categoryFilter;
      const matchesStatus =
        statusFilter === "Semua" ||
        (statusFilter === "Aktif" ? product.active : !product.active);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const pageProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);
  const firstItem = filteredProducts.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, filteredProducts.length);
  function openDialog(mode: NonNullable<ProductDialog>["mode"], product?: Product) {
    setDialog({ mode, productId: product?.id });
    setForm(product
      ? {
          ...product,
          description: product.description ?? "",
        }
      : blankForm);
    setImageName("");
    setImageError("");
  }

  function selectImage(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setImageError("Pilih gambar berformat JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 750 * 1024) {
      setImageError("Ukuran gambar maksimal 750 KB.");
      return;
    }
    setImageName(file.name);
    setImageError("");
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const result = reader.result;
      if (typeof result !== "string") {
        setImageError("Gambar tidak dapat dibaca.");
        return;
      }
      setForm((current) => ({ ...current, imageUrl: result }));
    });
    reader.addEventListener("error", () => {
      setImageError("Gambar tidak dapat dibaca.");
    });
    reader.readAsDataURL(file);
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialog || dialog.mode === "detail" || imageError) return;
    setServerError("");
    try {
      const body = { ...form, name: form.name.trim(), unit: form.unit.trim(), description: form.description.trim() };
      const saved = await apiRequest<Product>(
        dialog.mode === "create" ? "/api/v1/admin/produk" : `/api/v1/admin/produk/${encodeURIComponent(dialog.productId ?? "")}`,
        { method: dialog.mode === "create" ? "POST" : "PUT", body },
      );
      setProducts((current) => dialog.mode === "create"
        ? [saved, ...current]
        : current.map((product) => product.id === saved.id ? saved : product));
      setPage(1);
      setDialog(null);
      notify(dialog.mode === "create" ? "Produk berhasil ditambahkan." : "Perubahan produk berhasil disimpan.");
      setLoading(true);
      setServerError("");
      void loadProducts();
    } catch (reason) {
      setServerError(reason instanceof Error ? reason.message : "Perubahan produk gagal disimpan.");
    }
  }

  function resetFilters() {
    setSearch("");
    setCategoryFilter("Semua");
    setStatusFilter("Semua");
    setPage(1);
  }

  async function toggleProductStatus(product: Product) {
    setServerError("");
    try {
      const saved = await apiRequest<Product>(`/api/v1/admin/produk/${encodeURIComponent(product.id)}`, {
        method: "PUT",
        body: { ...product, active: !product.active },
      });
      setProducts((current) => current.map((item) => item.id === saved.id ? saved : item));
      setPage(1);
      notify(`Produk berhasil ${product.active ? "dinonaktifkan" : "diaktifkan"}.`);
      setLoading(true);
      setServerError("");
      void loadProducts();
    } catch (reason) {
      setServerError(reason instanceof Error ? reason.message : "Status produk gagal diperbarui.");
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>Katalog &amp; Persediaan</p>
          <h1>Kelola Produk</h1>
          <p className={styles.subtitle}>
            {loading ? "Memuat katalog..." : `${products.length} produk • data berasal dari backend`}
          </p>
        </div>
        <button className={styles.primaryButton} onClick={() => openDialog("create")} type="button">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Tambah Produk
        </button>
      </div>

      <section className={styles.productPanel} aria-label="Daftar produk">
        {serverError && <p className={styles.errorBanner} role="alert">{serverError}</p>}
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
              placeholder="Cari nama atau kategori produk..."
              value={search}
            />
          </label>
          <select
            aria-label="Filter kategori"
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setPage(1);
            }}
            value={categoryFilter}
          >
            <option>Semua</option>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
          <select
            aria-label="Filter status"
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            value={statusFilter}
          >
            <option>Semua</option>
            <option>Aktif</option>
            <option>Nonaktif</option>
          </select>
          <button className={styles.resetButton} onClick={resetFilters} type="button">
            Reset
          </button>
        </div>

        <div className={styles.tableScroll}>
          <table className={styles.productTable}>
            <thead>
              <tr>
                <th>Produk</th>
                <th>Kategori</th>
                <th>Harga</th>
                <th>Stok</th>
                <th>Kondisi</th>
                <th>Terakhir diperbarui</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {pageProducts.length > 0 ? pageProducts.map((product) => {
                const condition = getStockCondition(product);
                const imageUrl = product.imageUrl;
                return (
                  <tr key={product.id}>
                    <td>
                      <div className={styles.productIdentity}>
                        <span
                          aria-label={imageUrl ? product.name : undefined}
                          aria-hidden={imageUrl ? undefined : true}
                          className={styles.productThumb}
                          role={imageUrl ? "img" : undefined}
                          style={imageUrl ? { backgroundImage: `url("${imageUrl}")` } : undefined}
                        />
                        <strong>{product.name}</strong>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td className={styles.price}>{formatPrice(product.price)}</td>
                    <td>
                      <strong>{new Intl.NumberFormat("id-ID").format(product.stock)} {product.unit}</strong>
                      <span className={styles.subtleText}>{product.minimum === null ? "Min. stok belum diatur" : `Min. ${product.minimum}`}</span>
                    </td>
                    <td>
                      <span className={`${styles.stockBadge} ${condition.className}`}>{condition.label}</span>
                      <span className={`${styles.activeBadge} ${product.active ? "" : styles.inactiveBadge}`}>
                        {product.active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td>{product.lastUpdated}</td>
                    <td>
                      <div className={styles.rowActions}>
                        <button onClick={() => openDialog("detail", product)} type="button">Detail</button>
                        <button
                          aria-label={`Edit ${product.name}`}
                          onClick={() => openDialog("edit", product)}
                          type="button"
                        >
                          <svg aria-hidden="true" viewBox="0 0 24 24">
                            <path d="m14 5 5 5M4 20l4.2-.8L20 7.4 16.6 4 4.8 15.8 4 20Z" />
                          </svg>
                        </button>
                        <button
                          aria-label={`${product.active ? "Hapus atau arsipkan" : "Aktifkan"} ${product.name}`}
                          onClick={() => toggleProductStatus(product)}
                          type="button"
                        >
                          <svg aria-hidden="true" viewBox="0 0 24 24">
                            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td className={styles.emptyCell} colSpan={7}>
                    {loading ? "Memuat produk dari backend…" : "Produk tidak ditemukan. Coba ubah kata kunci atau filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.pagination}>
          <span>Menampilkan {firstItem}–{lastItem} dari {filteredProducts.length} data</span>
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

      <section className={styles.historyPanel}>
        <div className={styles.sectionHeading}>
          <h2>Riwayat Perubahan Stok</h2>
          <p>Riwayat perubahan stok dari backend</p>
        </div>
        <div className={styles.tableScroll}>
          <table className={styles.historyTable}>
            <thead>
              <tr>
                <th>Tanggal</th><th>Produk</th><th>Sebelum</th><th>Perubahan</th>
                <th>Sesudah</th><th>Jenis</th><th>Admin &amp; Catatan</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => <tr key={item.id}>
                <td>{new Date(item.dibuat).toLocaleString("id-ID")}</td>
                <td>{item.nama}</td>
                <td>{new Intl.NumberFormat("id-ID").format(item.sebelum)}</td>
                <td>{new Intl.NumberFormat("id-ID").format(item.sesudah - item.sebelum)}</td>
                <td>{new Intl.NumberFormat("id-ID").format(item.sesudah)}</td>
                <td>{item.jenis}</td>
                <td>{item.catatan}</td>
              </tr>)}
              {!history.length && <tr><td className={styles.emptyCell} colSpan={7}>{loading ? "Memuat riwayat…" : "Belum ada riwayat perubahan stok."}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {dialog && (
        <div className={styles.modalBackdrop} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDialog(null);
        }}>
          <section aria-labelledby="product-dialog-title" aria-modal="true" className={styles.modal} role="dialog">
            <header className={styles.modalHeader}>
              <div className={styles.modalIcon}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="m14 5 5 5M4 20l4.2-.8L20 7.4 16.6 4 4.8 15.8 4 20Z" />
                </svg>
              </div>
              <div>
                <p>{dialog.mode === "create" ? "Produk baru" : dialog.mode === "edit" ? "Perbarui produk" : "Detail produk"}</p>
                <h2 id="product-dialog-title">
                  {dialog.mode === "create" ? "Tambah Produk" : dialog.mode === "edit" ? "Edit Produk" : "Detail Produk"}
                </h2>
                <span>Perubahan disimpan pada katalog backend.</span>
              </div>
              <button aria-label="Tutup" className={styles.closeButton} onClick={() => setDialog(null)} type="button">
                ×
              </button>
            </header>

            <form onSubmit={saveProduct}>
              <div
                className={styles.uploadBox}
                onDragOver={(event) => {
                  if (dialog.mode !== "detail") event.preventDefault();
                }}
                onDrop={(event) => {
                  if (dialog.mode === "detail") return;
                  event.preventDefault();
                  selectImage(event.dataTransfer.files[0]);
                }}
              >
                <div className={styles.dropZone}>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v4h16v-4" />
                  </svg>
                  <strong>Tarik gambar ke sini</strong>
                  <span>JPG, PNG, atau WebP • Maks. 750 KB</span>
                  {imageError && <span className={styles.imageError} role="alert">{imageError}</span>}
                </div>
                <div className={styles.imagePreview}>
                  <span
                    className={styles.imagePreviewThumb}
                    style={form.imageUrl ? { backgroundImage: `url("${form.imageUrl}")` } : undefined}
                  />
                  <div>
                    <strong>{imageName || (form.imageUrl ? "Gambar produk" : "Belum ada gambar")}</strong>
                    <span>Gambar disimpan bersama data produk</span>
                  </div>
                  <input
                    accept="image/png,image/jpeg,image/webp"
                    className={styles.fileInput}
                    onChange={(event) => {
                      selectImage(event.target.files?.[0]);
                      event.currentTarget.value = "";
                    }}
                    ref={fileInput}
                    type="file"
                  />
                  <button
                    disabled={dialog.mode === "detail"}
                    onClick={() => fileInput.current?.click()}
                    type="button"
                  >
                    Pilih Gambar
                  </button>
                </div>
              </div>

              <div className={styles.formGrid}>
                <label className={styles.fullField}>
                  Nama produk *
                  <input
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                    placeholder="Masukkan nama produk"
                    readOnly={dialog.mode === "detail"}
                    required
                    value={form.name}
                  />
                </label>
                <label>
                  Kategori *
                  <select
                    disabled={dialog.mode === "detail"}
                    onChange={(event) => setForm((current) => ({ ...current, category: event.target.value as Category }))}
                    value={form.category}
                  >
                    {categories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </label>
                <label>
                  Deskripsi *
                  <textarea
                    disabled={dialog.mode === "detail"}
                    onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                    placeholder="Deskripsi produk"
                    required={dialog.mode !== "detail"}
                    rows={3}
                    value={form.description}
                  />
                </label>
                <label>
                  Harga *
                  <input
                    min="0"
                    onChange={(event) => setForm((current) => ({ ...current, price: Number(event.target.value) }))}
                    readOnly={dialog.mode === "detail"}
                    required
                    type="number"
                    value={form.price}
                  />
                </label>
                <label>
                  Jumlah stok
                  <input
                    min="0"
                    onChange={(event) => setForm((current) => ({ ...current, stock: Number(event.target.value) }))}
                    readOnly={dialog.mode === "detail"}
                    type="number"
                    value={form.stock}
                  />
                </label>
                <label>
                  Satuan
                  <input
                    onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))}
                    readOnly={dialog.mode === "detail"}
                    value={form.unit}
                  />
                </label>
                <label>
                  Minimum pembelian
                  <input min="1" onChange={(event) => setForm((current) => ({ ...current, minOrder: Number(event.target.value) }))} readOnly={dialog.mode === "detail"} required type="number" value={form.minOrder} />
                </label>
                <label>
                  Kelipatan pembelian
                  <input min="1" onChange={(event) => setForm((current) => ({ ...current, step: Number(event.target.value) }))} readOnly={dialog.mode === "detail"} required type="number" value={form.step} />
                </label>
                <label>
                  Batas minimum stok
                  <input
                    min="0"
                    onChange={(event) => setForm((current) => ({ ...current, minimum: event.target.value === "" ? null : Number(event.target.value) }))}
                    readOnly={dialog.mode === "detail"}
                    type="number"
                    value={form.minimum ?? ""}
                  />
                </label>
                <label>
                  Status produk
                  <select
                    disabled={dialog.mode === "detail"}
                    onChange={(event) => setForm((current) => ({ ...current, active: event.target.value === "Aktif" }))}
                    value={form.active ? "Aktif" : "Nonaktif"}
                  >
                    <option>Aktif</option>
                    <option>Nonaktif</option>
                  </select>
                </label>
              </div>

              <footer className={styles.modalActions}>
                <button className={styles.cancelButton} onClick={() => setDialog(null)} type="button">
                  {dialog.mode === "detail" ? "Tutup" : "Batal"}
                </button>
                {dialog.mode !== "detail" && (
                  <button className={styles.primaryButton} type="submit">
                    Simpan Produk
                  </button>
                )}
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
