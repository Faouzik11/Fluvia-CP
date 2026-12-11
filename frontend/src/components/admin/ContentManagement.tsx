"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { rp } from "../../lib/data";
import { apiRequest } from "../../lib/api";
import { usePublicContent } from "../../lib/public-content";
import { useNotifications } from "../NotificationProvider";
import styles from "./ContentManagement.module.css";

type Page = "overview" | "banner" | "banner-edit" | "advantages" | "products" | "about" | "steps" | "reviews" | "faq" | "cta" | "footer" | "preview" | "flow";
type Entry = { id: string; title: string; body: string; active: boolean };
type Banner = Entry & { name: string; label: string; primaryText: string; primaryLink: string; secondaryText: string; secondaryLink: string; image: string; imageAlt: string };
type Faq = Entry & { category: string };
type Content = {
  banners: Banner[];
  advantages: Entry[];
  steps: Entry[];
  faqs: Faq[];
  about: { name: string; label: string; title: string; body: string; year: string; info: string; image: string; points: string[] };
  cta: { label: string; title: string; body: string; button: string; link: string; active: boolean };
  footer: { brand: string; description: string; home: string; products: string; faq: string; feedback: string; phone: string; address: string; hours: string; maps: string; instagram: string; copyright: string; shipping: string };
  featured: string[];
  reviews: string[];
  reviewCount: string;
  reviewOrder: string;
};

const initialContent: Content = {
  banners: [
    { id: "banner-1", name: "Banner utama homepage", title: "Langkah awal budidaya patin dimulai dari bibit yang tepat.", body: "Bibit patin ukuran 3/5 inci untuk kebutuhan pembesaran, dilengkapi pakan, vitamin, dan obat pendukung budidaya.", active: true, label: "Mitra budidaya · Barokah Farm sejak 2014", primaryText: "Lihat Katalog Produk", primaryLink: "/produk", secondaryText: "Baca FAQ", secondaryLink: "/faq", image: "", imageAlt: "Kolam budidaya ikan patin" },
    { id: "banner-2", name: "Slide bibit", title: "Slide bibit", body: "Pilihan bibit patin untuk kebutuhan pembesaran.", active: true, label: "", primaryText: "", primaryLink: "", secondaryText: "", secondaryLink: "", image: "", imageAlt: "" },
    { id: "banner-3", name: "Slide pendukung", title: "Slide pendukung", body: "Pakan, vitamin, dan obat pendukung budidaya.", active: false, label: "", primaryText: "", primaryLink: "", secondaryText: "", secondaryLink: "", image: "", imageAlt: "" },
  ],
  advantages: [
    { id: "adv-1", title: "Bibit siap pembesaran", body: "Bibit patin ukuran 3/5 inci untuk kebutuhan budidaya.", active: true },
    { id: "adv-2", title: "Proses terpercaya", body: "Proses pemesanan dan konfirmasi dilakukan dengan jelas.", active: true },
    { id: "adv-3", title: "Pengiriman terencana", body: "Ketentuan pengiriman disesuaikan dengan jenis produk.", active: true },
  ],
  steps: [
    { id: "step-1", title: "Tentukan jumlah", body: "Pilih jumlah bibit atau produk sesuai kebutuhan.", active: true },
    { id: "step-2", title: "Lengkapi data", body: "Masukkan data pelanggan dan detail pengiriman.", active: true },
    { id: "step-3", title: "Konfirmasi", body: "Periksa ringkasan pesanan dan lanjutkan melalui WhatsApp.", active: true },
    { id: "step-4", title: "Pesanan diproses", body: "Admin mengonfirmasi pesanan dan proses pengiriman.", active: true },
  ],
  faqs: [
    { id: "faq-1", category: "Pemesanan", title: "Berapa ukuran bibit patin yang tersedia?", body: "Bibit patin ukuran 3/5 inci tersedia untuk kebutuhan pembesaran.", active: true },
    { id: "faq-2", category: "Pemesanan", title: "Bagaimana cara melakukan pemesanan?", body: "Pilih produk, masukkan jumlah, lengkapi data, lalu konfirmasi melalui WhatsApp.", active: true },
    { id: "faq-3", category: "Pembayaran", title: "Bagaimana proses konfirmasi pesanan?", body: "Admin akan memeriksa detail pesanan dan menginformasikan pembayaran.", active: true },
    { id: "faq-4", category: "Pengiriman", title: "Bagaimana pengiriman bibit dilakukan?", body: "Pengiriman bibit mengikuti titik temu atau area drop-off yang disepakati.", active: true },
    { id: "faq-5", category: "Pengiriman", title: "Apakah produk pakan dikirim ke alamat?", body: "Produk pendukung dapat dikirim ke alamat tujuan sesuai ketentuan.", active: true },
  ],
  about: { name: "Barokah Farm", label: "FLUVIA × BAROKAH FARM", title: "Pengalaman Barokah Farm sejak 2014, kini terhubung lewat FLUVIA.", body: "Barokah Farm menyediakan bibit ikan patin dan kebutuhan pendukung budidaya. FLUVIA membantu pelanggan mendapatkan informasi dan melakukan pemesanan secara lebih terstruktur.", year: "2014", info: "Mitra budidaya berpengalaman", image: "", points: ["Informasi tanpa kerumitan", "Didukung mitra berpengalaman", "Pengalaman sejak 2014"] },
  cta: { label: "SIAP MEMBELI?", title: "Lengkapi kebutuhan budidaya patin.", body: "Pesan bibit 3/5 inci dan tambahkan produk pendukung yang dibutuhkan.", button: "Mulai Pesan Bibit", link: "/produk", active: true },
  footer: { brand: "FLUVIA × BAROKAH FARM", description: "Menyediakan informasi bibit patin 3/5 inci beserta pakan, vitamin, dan obat ikan.", home: "/", products: "/produk", faq: "/faq", feedback: "/feedback", phone: "082249741795", address: "Jl. KH Abdul Rozak, Kp. Pedurenan, RT 03/RW 11, Kel. Jatiluhur, Kec. Jatiasih, Kota Bekasi", hours: "Senin–Sabtu · 08.00–17.00", maps: "", instagram: "", copyright: "© FLUVIA × Barokah Farm", shipping: "Pengiriman dan titik drop-off disepakati bersama." },
  featured: [],
  reviews: [],
  reviewCount: "2",
  reviewOrder: "Terbaru terlebih dahulu",
};

type CmsProduct = { id: string; name: string; category: string; price: string; available: boolean; imageUrl?: string | null };
type CmsReview = { id: number; name: string; comment: string; rating: number; status: string; publishConsent: boolean };
type ContentState = { draft: Content | null; published: Content | null; revision: number };
const entryIcons: Record<string, string> = { "adv-1": "fish", "adv-2": "shield check", "adv-3": "truck", "step-1": "shopping-cart", "step-2": "clipboard-list", "step-3": "message-circle", "step-4": "package-check" };

const sections: { page: Page; title: string; description: string; action: string; automatic?: boolean }[] = [
  { page: "banner", title: "Banner Utama", description: "Gambar hero, judul, deskripsi, tombol, dan slide carousel.", action: "Atur banner" },
  { page: "advantages", title: "Informasi Keunggulan", description: "Atur ikon, judul, dan deskripsi tiga keunggulan utama.", action: "Atur keunggulan" },
  { page: "products", title: "Produk Unggulan", description: "Pilih produk dan tentukan urutan tampil.", action: "Pilih produk", automatic: true },
  { page: "about", title: "Tentang Barokah Farm", description: "Foto usaha, profil, tahun berdiri, dan informasi pendukung.", action: "Edit profil" },
  { page: "steps", title: "Tahapan Pemesanan", description: "Atur langkah pemesanan, judul, deskripsi, dan urutannya.", action: "Atur tahapan" },
  { page: "reviews", title: "Pengalaman Pelanggan", description: "Pilih ulasan yang tampil pada homepage.", action: "Pilih ulasan", automatic: true },
  { page: "faq", title: "FAQ", description: "Kelola kategori, pertanyaan, jawaban, dan urutan tampil.", action: "Kelola FAQ" },
  { page: "cta", title: "Banner CTA", description: "Atur judul ajakan, deskripsi, teks tombol, dan tujuan link.", action: "Atur CTA" },
  { page: "footer", title: "Footer Website", description: "Deskripsi usaha, WhatsApp, lokasi, tautan, dan hak cipta.", action: "Edit footer" },
];

const pageDetails: Record<Exclude<Page, "overview">, { title: string; description: string; flow: string }> = {
  banner: { title: "Banner Utama", description: "Kelola banner hero dan slide carousel yang tampil di bagian atas homepage.", flow: "01" },
  "banner-edit": { title: "Tambah / Edit Banner", description: "Isi materi banner, atur tombol tujuan, lalu simpan sebagai draft atau publikasi.", flow: "02" },
  advantages: { title: "Informasi Keunggulan", description: "Atur tiga poin keunggulan yang tampil tepat di bawah banner homepage.", flow: "03" },
  products: { title: "Produk Unggulan", description: "Pilih produk yang sudah tersedia di Kelola Produk. Detail produk tidak diinput ulang.", flow: "04" },
  about: { title: "Tentang Barokah Farm", description: "Kelola profil usaha yang tampil pada section Tentang Kami di homepage.", flow: "05" },
  steps: { title: "Tahapan Pemesanan", description: "Atur langkah pemesanan yang membantu pelanggan memahami alur transaksi.", flow: "06" },
  reviews: { title: "Pengalaman Pelanggan", description: "Pilih ulasan yang layak ditampilkan di homepage.", flow: "07" },
  faq: { title: "FAQ", description: "Kelola pertanyaan dan jawaban pelanggan. FAQ tidak menggunakan gambar.", flow: "08" },
  cta: { title: "Banner CTA", description: "Atur ajakan pemesanan yang tampil sebelum footer homepage.", flow: "10" },
  footer: { title: "Footer Website", description: "Kelola informasi kontak dan tautan yang tampil pada bagian bawah website.", flow: "11" },
  preview: { title: "Preview & Publikasi", description: "Periksa perubahan seluruh section sebelum menerapkan ke website pelanggan.", flow: "12" },
  flow: { title: "Peta Alur Kelola Konten", description: "Panduan hubungan antartahapan dari overview hingga publikasi website.", flow: "13" },
};

const flowSteps: { number: string; title: string; description: string; target: Page }[] = [
  { number: "01", title: "Overview Kelola Konten", description: "Pilih section yang ingin dikelola.", target: "overview" },
  { number: "02", title: "Daftar Konten", description: "Lihat konten aktif, draft, dan urutan tampil.", target: "banner" },
  { number: "03", title: "Tambah / Edit", description: "Isi form sesuai tipe konten.", target: "banner" },
  { number: "04", title: "Simpan Draft", description: "Simpan perubahan ke backend tanpa mengubah konten terbit.", target: "overview" },
  { number: "05", title: "Preview Website", description: "Periksa tampilan homepage.", target: "preview" },
  { number: "06", title: "Publikasikan", description: "Terapkan perubahan ke website pelanggan.", target: "preview" },
];

function Field({ label, value, onChange, multiline = false, type = "text" }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; type?: string }) {
  return <label className={styles.field}>{label}{multiline ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={3} /> : <input type={type} value={value} onChange={(event) => onChange(event.target.value)} />}</label>;
}

function Panel({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  return <section className={styles.panel}><div className={styles.panelHeader}><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>;
}

function Badge({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return <span className={`${styles.badge} ${muted ? styles.badgeMuted : ""}`}>{children}</span>;
}

function makeId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

export default function ContentManagement() {
  const [page, setPage] = useState<Page>("overview");
  const [content, setContent] = useState<Content>(initialContent);
  const [savedDraft, setSavedDraft] = useState<Content | null>(null);
  const [published, setPublished] = useState<Content>(initialContent);
  const [revision, setRevision] = useState(0);
  const [products, setProducts] = useState<CmsProduct[]>([]);
  const [reviews, setReviews] = useState<CmsReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [bannerId, setBannerId] = useState("banner-1");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua kategori");
  const { notify } = useNotifications();
  const { refresh: refreshPublicContent } = usePublicContent();
  const [remove, setRemove] = useState<{ list: "banners" | "advantages" | "steps" | "faqs"; id: string; title: string } | null>(null);
  const [readingImage, setReadingImage] = useState(false);
  const imageSequence = useRef(0);
  const banner = content.banners.find((item) => item.id === bannerId);
  const dirty = JSON.stringify(content) !== JSON.stringify(published);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<ContentState>("/api/v1/admin/konten"),
      apiRequest<Array<{ id: string; name: string; category: string; price: number; active: boolean; imageUrl?: string | null }>>("/api/v1/admin/produk"),
      apiRequest<CmsReview[]>("/api/v1/admin/feedback"),
    ]).then(([state, catalog, feedback]) => {
      if (!active) return;
      const livePublished = state.published ?? initialContent;
      const editorContent = state.draft ?? state.published ?? initialContent;
      setContent(editorContent);
      setSavedDraft(state.draft);
      setPublished(livePublished);
      setRevision(state.revision);
      setProducts(catalog.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        price: `${rp(item.price)}`,
        available: item.active,
        imageUrl: item.imageUrl,
      })));
      setReviews(feedback);
    }).catch((reason: unknown) => {
      if (!active) return;
      const message = reason instanceof Error ? reason.message : "Data Kelola Konten gagal dimuat.";
      setLoadError(message);
      notify(message, "error");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [notify]);

  function navigate(next: Page) {
    imageSequence.current += 1;
    setReadingImage(false);
    setPage(next);
    setSearch("");
    setCategory("Semua kategori");
  }

  function updateEntry(list: "advantages" | "steps", id: string, patch: Partial<Entry>) {
    setContent((current) => ({ ...current, [list]: current[list].map((item) => item.id === id ? { ...item, ...patch } : item) }));
  }
  function updateBanner(id: string, patch: Partial<Banner>) {
    setContent((current) => ({ ...current, banners: current.banners.map((item) => item.id === id ? { ...item, ...patch } : item) }));
  }
  function updateFaq(id: string, patch: Partial<Faq>) {
    setContent((current) => ({ ...current, faqs: current.faqs.map((item) => item.id === id ? { ...item, ...patch } : item) }));
  }
  async function save(kind: "draft" | "publish") {
    if (readingImage || loading || saving) return;
    const invalidGroup = [
      { title: "Banner Utama", items: content.banners },
      { title: "Informasi Keunggulan", items: content.advantages },
      { title: "Tahapan Pemesanan", items: content.steps },
      { title: "FAQ", items: content.faqs },
    ].find((group) => group.items.some((item) => !item.title.trim() || !item.body.trim()));
    if (invalidGroup) {
      notify(`Judul dan deskripsi atau jawaban setiap konten di ${invalidGroup.title} wajib diisi sebelum menyimpan.`, "error");
      return;
    }
    setSaving(true);
    try {
      const state = await apiRequest<ContentState>("/api/v1/admin/konten", {
        method: "PUT",
        body: { content, revision, mode: kind },
      });
      setRevision(state.revision);
      setSavedDraft(state.draft);
      setPublished(state.published ?? initialContent);
      if (kind === "publish") await refreshPublicContent();
      setLoadError("");
      notify(kind === "draft" ? "Draft konten tersimpan di backend." : "Konten berhasil dipublikasikan ke website.");
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Konten gagal disimpan.";
      setLoadError(message);
      notify(message, "error");
    } finally {
      setSaving(false);
    }
  }
  function upload(event: ChangeEvent<HTMLInputElement>, target: "banner" | "about") {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const sequence = ++imageSequence.current;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 750 * 1024) {
      setReadingImage(false);
      notify("Gunakan gambar JPG, PNG, atau WebP dengan ukuran maksimal 750 KB.", "error");
      return;
    }
    const targetBanner = bannerId;
    const reader = new FileReader();
    setReadingImage(true);
    reader.onload = () => {
      if (sequence !== imageSequence.current) return;
      setReadingImage(false);
      if (typeof reader.result !== "string") {
        notify("Gambar tidak dapat dibaca. Coba pilih kembali.", "error");
        return;
      }
      const image = reader.result;
      if (target === "banner") updateBanner(targetBanner, { image });
      else setContent((current) => ({ ...current, about: { ...current.about, image } }));
      notify("Gambar berhasil dimuat ke preview.");
    };
    reader.onerror = () => { if (sequence === imageSequence.current) { setReadingImage(false); notify("Gambar tidak dapat dibaca. Coba pilih kembali.", "error"); } };
    reader.readAsDataURL(file);
  }
  function addBanner() {
    const id = makeId("banner");
    setContent((current) => ({ ...current, banners: [...current.banners, { id, name: "", title: "", body: "", active: false, label: "", primaryText: "", primaryLink: "", secondaryText: "", secondaryLink: "", image: "", imageAlt: "" }] }));
    setBannerId(id);
    navigate("banner-edit");
  }
  function deleteEntry() {
    if (!remove) return;
    if (remove.list === "banners" && remove.id === bannerId) {
      const nextBanner = content.banners.find((item) => item.id !== remove.id);
      setBannerId(nextBanner?.id ?? "");
      setPage("banner");
    }
    setContent((current) => ({ ...current, [remove.list]: current[remove.list].filter((item) => item.id !== remove.id) }));
    setRemove(null);
    notify("Konten dihapus dari draft yang belum disimpan.");
  }
  const setAbout = (patch: Partial<Content["about"]>) => setContent((current) => ({ ...current, about: { ...current.about, ...patch } }));
  const setCta = (patch: Partial<Content["cta"]>) => setContent((current) => ({ ...current, cta: { ...current.cta, ...patch } }));
  const setFooter = (patch: Partial<Content["footer"]>) => setContent((current) => ({ ...current, footer: { ...current.footer, ...patch } }));

  return <section className={styles.page} aria-label="Kelola Konten">
    <header className={styles.header}>
      <div>
        <p className={styles.eyebrow}>PENGELOLAAN WEBSITE{page !== "overview" && " / KELOLA KONTEN"}</p>
        <h1>{page === "overview" ? "Kelola Konten" : pageDetails[page].title}</h1>
        <p>{page === "overview" ? "Atur informasi dan tampilan halaman website Fluvia dalam satu tempat." : pageDetails[page].description}</p>
        {page !== "overview" && <div className={styles.breadcrumb}><button type="button" onClick={() => navigate("overview")}>Kelola Konten</button> / {pageDetails[page].title}</div>}
      </div>
      {page === "overview" ? <Link className={styles.secondaryButton} href="/" target="_blank" rel="noopener noreferrer">↗ &nbsp; Preview Website</Link> : <div className={styles.headerActions}>
        <button type="button" className={styles.secondaryButton} onClick={() => navigate("overview")}>← Kembali ke Kelola Konten</button>
        <Badge>FLOW {pageDetails[page].flow} / 12</Badge>
      </div>}
    </header>
    {loadError && <div className={styles.simulation} role="alert"><strong>Masalah backend</strong><span>{loadError}</span></div>}
    {loading && <div className={styles.simulation}><strong>Memuat konten</strong><span>Mengambil draft, produk, dan feedback dari backend…</span></div>}
    {saving && <div className={styles.simulation}><strong>Menyimpan</strong><span>Perubahan sedang disimpan ke backend…</span></div>}

    {page === "overview" && <>
      <div className={styles.stats}>{[["09", "Section website"], ["07", "Dikelola langsung"], ["02", "Terhubung ke data"]].map(([number, text]) => <div key={text}><strong>{number}</strong><span>{text}</span></div>)}</div>
      <div className={styles.overviewHeading}><p className={styles.eyebrow}>SECTION HOMEPAGE</p><p>Pilih section untuk mengubah konten yang ditampilkan kepada pelanggan.</p></div>
      <div className={styles.sectionGrid}>{sections.map((section, index) => <article key={section.page} className={styles.sectionCard}>
        <div className={styles.cardTop}><span className={styles.cardNumber}>{String(index + 1).padStart(2, "0")}</span><Badge muted={section.automatic}>{section.automatic ? "Terhubung" : "Aktif"}</Badge></div>
        <h2>{section.title}</h2><p>{section.description}</p>
        <span className={styles.cardInfo}>{section.automatic ? "Mengikuti data katalog / feedback" : section.page === "faq" ? "Teks saja · tanpa gambar" : "Konten dari backend"}</span>
        <button type="button" onClick={() => navigate(section.page)}>{section.action} →</button>
      </article>)}</div>
      <div className={styles.note}><strong>Catatan pengelolaan</strong><p>Produk unggulan mengambil katalog aktif, sedangkan ulasan mengambil feedback yang sudah ditinjau dan mendapat persetujuan untuk ditampilkan. FAQ berisi teks.</p></div>
      <button type="button" className={styles.flowLink} onClick={() => navigate("flow")}>FLOW LENGKAP: Banner · Keunggulan · Produk Unggulan · Tentang Kami · Tahapan · Feedback · FAQ · CTA · Footer · Preview &amp; Publikasi →</button>
    </>}

    {page === "banner" && <div className={styles.twoColumns}>
      <Panel title="Daftar banner" subtitle="Atur urutan dan status banner yang tampil di homepage." action={<button className={styles.primaryButton} type="button" onClick={addBanner}>＋ Tambah Banner</button>}>
        <div className={styles.rows}>{content.banners.map((item, index) => <article className={styles.bannerRow} key={item.id}>
          <div className={styles.thumbnail} style={item.image ? { backgroundImage: `url("${item.image}")` } : undefined}>{!item.image && "GAMBAR"}</div>
          <div className={styles.rowContent}><strong>{item.name || "Banner baru"}</strong><p>{item.body || "Belum ada deskripsi"}</p><div className={styles.inlineActions}><button type="button" onClick={() => { setBannerId(item.id); navigate("banner-edit"); }}>Edit</button><button type="button" onClick={() => setContent((current) => ({ ...current, banners: [...current.banners, { ...item, id: makeId("banner"), name: `${item.name} (salinan)` }] }))}>Duplikat</button><button type="button" onClick={() => setRemove({ list: "banners", id: item.id, title: item.name || "Banner baru" })}>Hapus</button><button type="button" disabled={index === 0} onClick={() => setContent((current) => { const items = [...current.banners]; [items[index - 1], items[index]] = [items[index], items[index - 1]]; return { ...current, banners: items }; })}>Naik</button></div></div>
          <Badge muted={!item.active}>{item.active ? "Aktif" : "Draft"}</Badge>
        </article>)}</div>
      </Panel>
      <Panel title="Pengaturan tampilan"><div className={styles.form}><label className={styles.field}>Jumlah slide<span className={styles.readonly}>{content.banners.length} banner</span></label><label className={styles.field}>Posisi section<span className={styles.readonly}>Paling atas homepage</span></label><Badge>Auto-rotasi aktif</Badge><p className={styles.hint}>Banner nonaktif tidak ditampilkan pada preview.</p></div></Panel>
    </div>}

    {page === "banner-edit" && banner && <div className={styles.twoColumns}>
      <Panel title="Informasi banner"><div className={styles.form}>
        <Field label="Nama internal banner" value={banner.name} onChange={(value) => updateBanner(banner.id, { name: value })} />
        <Field label="Label kecil" value={banner.label} onChange={(value) => updateBanner(banner.id, { label: value })} />
        <Field label="Judul utama" value={banner.title} onChange={(value) => updateBanner(banner.id, { title: value })} multiline />
        <Field label="Deskripsi" value={banner.body} onChange={(value) => updateBanner(banner.id, { body: value })} multiline />
        <div className={styles.fieldGrid}><Field label="Teks tombol utama" value={banner.primaryText} onChange={(value) => updateBanner(banner.id, { primaryText: value })} /><Field label="Tujuan tombol utama" value={banner.primaryLink} onChange={(value) => updateBanner(banner.id, { primaryLink: value })} /><Field label="Teks tombol kedua" value={banner.secondaryText} onChange={(value) => updateBanner(banner.id, { secondaryText: value })} /><Field label="Tujuan tombol kedua" value={banner.secondaryLink} onChange={(value) => updateBanner(banner.id, { secondaryLink: value })} /></div>
      </div></Panel>
      <Panel title="Gambar banner"><div className={styles.form}>
        <div className={styles.imagePreview} style={banner.image ? { backgroundImage: `url("${banner.image}")` } : undefined}>{!banner.image && "AREA PREVIEW GAMBAR"}</div>
        <label className={styles.uploadButton}>{readingImage ? "Membaca gambar..." : "Unggah / Ganti Gambar"}<input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(event) => upload(event, "banner")} disabled={readingImage} /></label>
        <Field label="Teks alternatif gambar" value={banner.imageAlt} onChange={(value) => updateBanner(banner.id, { imageAlt: value })} />
        <label className={styles.field}>Status banner<select value={banner.active ? "Aktif" : "Draft"} onChange={(event) => updateBanner(banner.id, { active: event.target.value === "Aktif" })}><option>Aktif</option><option>Draft</option></select></label>
        <label className={styles.field}>Urutan tampil<select value={content.banners.findIndex((item) => item.id === banner.id)} onChange={(event) => setContent((current) => { const items = [...current.banners]; const from = items.findIndex((item) => item.id === banner.id); const [item] = items.splice(from, 1); items.splice(Number(event.target.value), 0, item); return { ...current, banners: items }; })}>{content.banners.map((item, index) => <option key={item.id} value={index}>{index + 1}</option>)}</select></label>
        <Badge>Rasio rekomendasi 16:9</Badge><p className={styles.hint}>JPG, PNG, atau WebP · maksimal 750 KB</p>
        <button type="button" className={styles.secondaryButton} onClick={() => navigate("banner")}>Kembali ke daftar banner</button>
      </div></Panel>
    </div>}

    {(page === "advantages" || page === "steps") && <Panel title={page === "advantages" ? "Informasi keunggulan homepage" : "Langkah pemesanan"} subtitle={page === "advantages" ? "Gunakan ikon sederhana dan deskripsi singkat agar mudah dibaca pelanggan." : "Urutan ini menjelaskan alur pelanggan, bukan status pesanan aktual."}>
      <div className={styles.rows}>{content[page].map((item, index) => <div className={styles.editRow} key={item.id}>
        <span className={styles.cardNumber}>{String(index + 1).padStart(2, "0")}</span>
        <span className={styles.iconLabel}>{entryIcons[item.id] || "section"}</span>
        <div className={styles.form}><Field label={page === "advantages" ? "Judul keunggulan" : "Judul langkah"} value={item.title} onChange={(value) => updateEntry(page, item.id, { title: value })} /><Field label="Deskripsi" value={item.body} onChange={(value) => updateEntry(page, item.id, { body: value })} /></div>
        <div className={styles.rowActions}><Badge muted={!item.active}>{item.active ? "Aktif" : "Nonaktif"}</Badge><button type="button" onClick={() => updateEntry(page, item.id, { active: !item.active })}>{item.active ? "Nonaktifkan" : "Aktifkan"}</button><button type="button" disabled={index === 0} onClick={() => setContent((current) => { const items = [...current[page]]; [items[index - 1], items[index]] = [items[index], items[index - 1]]; return { ...current, [page]: items }; })}>Naik</button><button type="button" onClick={() => setRemove({ list: page, id: item.id, title: item.title || "Konten baru" })}>Hapus</button></div>
      </div>)}</div>
      <button type="button" className={styles.secondaryButton} onClick={() => setContent((current) => ({ ...current, [page]: [...current[page], { id: makeId(page), title: "", body: "", active: true }] }))}>＋ Tambah {page === "advantages" ? "Keunggulan" : "Tahapan"}</button>
    </Panel>}

    {page === "products" && <div className={styles.productColumns}>
      <Panel title="Produk ditampilkan"><Badge>{content.featured.length} produk dipilih</Badge><div className={styles.rows}>{content.featured.map((id, index) => { const item = products.find((product) => product.id === id); return item && <div className={styles.catalogRow} key={id}><div className={styles.thumbnail}>{item.imageUrl ? <Image src={item.imageUrl} alt="" width={80} height={80} unoptimized={item.imageUrl.startsWith("data:")} /> : "FOTO"}</div><div className={styles.rowContent}><strong>{item.name}</strong><p>{item.price}</p><Badge>Urutan {index + 1}</Badge><div className={styles.inlineActions}><button type="button" onClick={() => setContent((current) => ({ ...current, featured: current.featured.filter((value) => value !== id) }))}>Lepas dari unggulan</button><button type="button" disabled={index === 0} onClick={() => setContent((current) => { const featured = [...current.featured]; [featured[index - 1], featured[index]] = [featured[index], featured[index - 1]]; return { ...current, featured }; })}>Naik</button></div></div></div>; })}{!content.featured.length && <p className={styles.hint}>Belum ada produk unggulan yang dipilih.</p>}</div></Panel>
      <Panel title="Pilih dari katalog produk" subtitle="Data aktif diambil dari Kelola Produk.">
        <Field label="Cari produk" value={search} onChange={setSearch} />
        <div className={styles.categoryFilters}>{["Semua kategori", ...Array.from(new Set(products.map((item) => item.category)))].map((item) => <button type="button" key={item} className={category === item ? styles.selectedFilter : ""} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <div className={styles.rows}>{products.filter((item) => (category === "Semua kategori" || item.category === category) && item.name.toLowerCase().includes(search.toLowerCase().trim())).map((item) => <div className={styles.catalogRow} key={item.id}><div className={styles.thumbnail} style={item.imageUrl ? { backgroundImage: `url("${item.imageUrl}")` } : undefined}>{!item.imageUrl && "FOTO"}</div><div className={styles.rowContent}><strong>{item.name}</strong><p>{item.category} · {item.available ? "Tersedia" : "Stok habis"}</p></div><button type="button" className={styles.primaryButton} disabled={!item.available || content.featured.includes(item.id)} onClick={() => setContent((current) => ({ ...current, featured: [...current.featured, item.id] }))}>{!item.available ? "Tidak tersedia" : content.featured.includes(item.id) ? "Dipilih" : "Pilih"}</button></div>)}</div>
      </Panel>
    </div>}

    {page === "about" && <div className={styles.twoColumns}>
      <Panel title="Informasi profil"><div className={styles.form}>
        <Field label="Nama usaha" value={content.about.name} onChange={(value) => setAbout({ name: value })} /><Field label="Label section" value={content.about.label} onChange={(value) => setAbout({ label: value })} /><Field label="Judul utama" value={content.about.title} onChange={(value) => setAbout({ title: value })} multiline /><Field label="Deskripsi usaha" value={content.about.body} onChange={(value) => setAbout({ body: value })} multiline /><div className={styles.fieldGrid}><Field label="Tahun berdiri" value={content.about.year} onChange={(value) => setAbout({ year: value })} /><Field label="Informasi pendukung" value={content.about.info} onChange={(value) => setAbout({ info: value })} /></div>
      </div></Panel>
      <Panel title="Foto profil usaha"><div className={styles.form}>
        <div className={styles.imagePreview} style={content.about.image ? { backgroundImage: `url("${content.about.image}")` } : undefined}>{!content.about.image && "FOTO BAROKAH FARM"}</div>
        <label className={styles.uploadButton}>{readingImage ? "Membaca gambar..." : "Unggah foto"}<input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(event) => upload(event, "about")} disabled={readingImage} /></label>
        {content.about.points.map((point, index) => <Field key={index} label={`Poin keunggulan ${index + 1}`} value={point} onChange={(value) => setAbout({ points: content.about.points.map((item, i) => i === index ? value : item) })} />)}
      </div></Panel>
    </div>}

    {page === "reviews" && <div className={styles.reviewColumns}>
      <Panel title="Pengaturan tampilan"><div className={styles.form}><label className={styles.field}>Jumlah ulasan<select value={content.reviewCount} onChange={(event) => setContent((current) => ({ ...current, reviewCount: event.target.value }))}>{["1", "2", "3", "4"].map((n) => <option key={n} value={n}>{n} ulasan</option>)}</select></label><label className={styles.field}>Urutan<select value={content.reviewOrder} onChange={(event) => setContent((current) => ({ ...current, reviewOrder: event.target.value }))}><option>Terbaru terlebih dahulu</option><option>Terlama terlebih dahulu</option></select></label><Badge>Section aktif</Badge><p className={styles.hint}>Hanya feedback berstatus Ditinjau dengan persetujuan publikasi dapat dipilih.</p></div></Panel>
      <Panel title="Pilih ulasan pelanggan" subtitle="Data terhubung ke Kelola Feedback."><Field label="Cari ulasan / pelanggan" value={search} onChange={setSearch} /><div className={styles.rows}>{reviews.filter((item) => `${item.name} ${item.comment}`.toLowerCase().includes(search.toLowerCase().trim())).map((item) => { const id = String(item.id); const allowed = item.status === "Ditinjau" && item.publishConsent; return <div className={styles.reviewRow} key={item.id}><div><strong>{item.name}</strong><div className={styles.stars}>{"★".repeat(item.rating)}{"☆".repeat(5 - item.rating)}</div><p>{item.comment}</p></div><div><Badge muted={!allowed}>{allowed ? "Siap ditampilkan" : item.status === "Ditinjau" ? "Belum ada persetujuan" : item.status}</Badge><label className={styles.check}><input type="checkbox" checked={content.reviews.includes(id)} disabled={!allowed} onChange={(event) => setContent((current) => ({ ...current, reviews: event.target.checked ? [...current.reviews, id] : current.reviews.filter((value) => value !== id) }))} /> Tampilkan</label></div></div>; })}{!reviews.length && <p className={styles.hint}>Belum ada feedback di backend.</p>}</div></Panel>
    </div>}

    {page === "faq" && <Panel title="Daftar pertanyaan umum" subtitle="Pertanyaan aktif dapat ditampilkan di homepage dan halaman FAQ lengkap." action={<button type="button" className={styles.primaryButton} onClick={() => setContent((current) => ({ ...current, faqs: [...current.faqs, { id: makeId("faq"), category: "Pemesanan", title: "", body: "", active: true }] }))}>＋ Tambah FAQ</button>}>
      <Field label="Cari pertanyaan" value={search} onChange={setSearch} />
      <div className={styles.categoryFilters}>{["Semua kategori", "Pemesanan", "Pembayaran", "Pengiriman"].map((item) => <button type="button" key={item} className={category === item ? styles.selectedFilter : ""} onClick={() => setCategory(item)}>{item}</button>)}</div>
      <div className={styles.rows}>{content.faqs.filter((item) => (category === "Semua kategori" || item.category === category) && `${item.title} ${item.body}`.toLowerCase().includes(search.toLowerCase().trim())).map((item) => <div className={styles.faqRow} key={item.id}>
        <label className={styles.field}>Kategori<select value={item.category} onChange={(event) => updateFaq(item.id, { category: event.target.value })}><option>Pemesanan</option><option>Pembayaran</option><option>Pengiriman</option></select></label>
        <div className={styles.form}><Field label="Pertanyaan" value={item.title} onChange={(value) => updateFaq(item.id, { title: value })} /><Field label="Jawaban" value={item.body} onChange={(value) => updateFaq(item.id, { body: value })} /></div>
        <div className={styles.rowActions}><button type="button" onClick={() => updateFaq(item.id, { active: !item.active })}>{item.active ? "Aktif" : "Nonaktif"}</button><button type="button" onClick={() => setRemove({ list: "faqs", id: item.id, title: item.title || "FAQ baru" })}>Hapus</button></div>
      </div>)}</div>
    </Panel>}

    {page === "cta" && <div className={styles.twoColumns}><Panel title="Konten ajakan pemesanan"><div className={styles.form}><Field label="Label kecil" value={content.cta.label} onChange={(value) => setCta({ label: value })} /><Field label="Judul CTA" value={content.cta.title} onChange={(value) => setCta({ title: value })} /><Field label="Deskripsi" value={content.cta.body} onChange={(value) => setCta({ body: value })} multiline /><div className={styles.fieldGrid}><Field label="Teks tombol" value={content.cta.button} onChange={(value) => setCta({ button: value })} /><Field label="Tujuan tombol" value={content.cta.link} onChange={(value) => setCta({ link: value })} /></div><label className={styles.field}>Status section<select value={content.cta.active ? "Aktif" : "Nonaktif"} onChange={(event) => setCta({ active: event.target.value === "Aktif" })}><option>Aktif</option><option>Nonaktif</option></select></label></div></Panel>
      <Panel title="Preview homepage"><div className={styles.heroPreview}><small>{content.cta.label}</small><h3>{content.cta.title}</h3><span>{content.cta.button} →</span></div></Panel></div>}

    {page === "footer" && <div className={styles.equalColumns}><Panel title="Identitas usaha"><div className={styles.form}>
      {([["brand", "Nama brand"], ["description", "Deskripsi footer"], ["home", "Tautan Beranda"], ["products", "Tautan Produk"], ["faq", "Tautan FAQ"], ["feedback", "Tautan Feedback"], ["shipping", "Informasi Pengiriman"]] as const).map(([key, label]) => <Field key={key} label={label} value={content.footer[key]} onChange={(value) => setFooter({ [key]: value })} multiline={key === "description" || key === "shipping"} />)}
    </div></Panel><Panel title="Informasi kontak"><div className={styles.form}>
      {([["phone", "Nomor WhatsApp"], ["address", "Alamat / lokasi"], ["hours", "Jam operasional"], ["maps", "Link Google Maps"], ["instagram", "Instagram (opsional)"], ["copyright", "Teks hak cipta"]] as const).map(([key, label]) => <Field key={key} label={label} value={content.footer[key]} onChange={(value) => setFooter({ [key]: value })} />)}<Badge>Data kontak wajib diverifikasi</Badge>
    </div></Panel></div>}

    {page === "preview" && <><div className={styles.previewColumns}><Panel title="Pemeriksaan sebelum publikasi"><div className={styles.checklist}>{sections.map((section) => <button type="button" key={section.page} onClick={() => navigate(section.page)}><span>✓</span><strong>{section.title}</strong><small>Periksa konten website</small></button>)}</div></Panel>
      <Panel title="Pratinjau homepage Fluvia" action={<Badge>DESKTOP</Badge>}><div className={styles.heroPreview}><small>{content.banners.find((item) => item.active)?.label}</small><h3>{content.banners.find((item) => item.active)?.title || "Belum ada banner aktif"}</h3><p>{content.banners.find((item) => item.active)?.body}</p></div><div className={styles.previewList}>{sections.slice(1).map((section) => <button type="button" key={section.page} onClick={() => navigate(section.page)}><strong>{section.title}</strong><span>{section.description}</span></button>)}</div></Panel></div>
      <div className={styles.publishPanel}><p>Publikasi menerapkan konten yang sudah disimpan ke website pelanggan.</p><div><button type="button" className={styles.secondaryButton} onClick={() => navigate("overview")}>Kembali Edit</button><button type="button" className={styles.primaryButton} onClick={() => void save("publish")} disabled={readingImage || loading || saving}>Publikasikan Semua Perubahan</button></div></div></>}

    {page === "flow" && <Panel title="Alur kerja admin" subtitle="Setiap section memiliki daftar konten dan pengelolaan tersendiri.">
      <div className={styles.flowGrid}>{flowSteps.map(({ number, title, description, target }) => <article key={number}><Badge>{number}</Badge><strong>{title}</strong><p>{description}</p><button type="button" onClick={() => navigate(target)}>LANJUT →</button></article>)}</div>
      <div className={styles.rules}><strong>Aturan sumber data</strong><p>Produk unggulan mengikuti katalog dan ulasan mengikuti feedback yang sudah disetujui untuk publikasi.</p><p>FAQ berupa teks dan tidak menggunakan gambar. Data pesanan tidak diedit dari Kelola Konten.</p></div>
    </Panel>}

    {page !== "overview" && page !== "preview" && page !== "flow" && <div className={styles.saveBar}>
      <span>{dirty ? "Perubahan belum dipublikasikan" : "Tidak ada perubahan baru"}{savedDraft && " · Draft tersimpan di backend"}</span>
      <div>{savedDraft && dirty && savedDraft !== content && <button type="button" className={styles.secondaryButton} onClick={() => { setContent(savedDraft); notify("Draft backend dipulihkan."); }}>Pulihkan Draft</button>}<button type="button" className={styles.secondaryButton} disabled={readingImage || loading || saving} onClick={() => void save("draft")}>{saving ? "Menyimpan…" : "Simpan Draft"}</button><button type="button" className={styles.primaryButton} disabled={readingImage || loading || saving} onClick={() => navigate("preview")}>Publikasikan</button></div>
    </div>}

    {remove && <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) setRemove(null); }}><section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="delete-title"><h2 id="delete-title">Hapus konten?</h2><p>Hapus “{remove.title}” dari draft yang belum disimpan?</p><div><button type="button" className={styles.secondaryButton} onClick={() => setRemove(null)}>Batal</button><button type="button" className={styles.dangerButton} onClick={deleteEntry}>Hapus</button></div></section></div>}
  </section>;
}
