"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./InformationCenter.module.css";

type Guide = {
  id: string;
  title: string;
  description: string;
  content: string[];
  readTime: string;
};

type GuideCategory = {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  guides: Guide[];
};

const guideCategories: GuideCategory[] = [
  {
    id: "dashboard",
    title: "Dashboard BI",
    description: "Memahami ringkasan performa bisnis",
    icon: "▥",
    color: "green",
    guides: [
      { id: "dashboard-kpi", title: "Memahami KPI pada Dashboard BI", description: "Membaca metrik dashboard dari data backend.", readTime: "3 menit", content: ["Dashboard merangkum data pesanan, pembayaran, stok, dan feedback sesuai peran.", "Nilai 0 berarti belum ada data pada rentang tanggal yang dipilih."] },
      { id: "dashboard-filter", title: "Menggunakan filter periode", description: "Atur periode agar ringkasan menampilkan data yang relevan.", readTime: "2 menit", content: ["Pilih periode dari kontrol dashboard. Untuk rentang khusus, isi tanggal awal dan akhir.", "Pilih Terapkan untuk memuat ringkasan dari backend sesuai rentang tersebut."] },
      { id: "dashboard-trend", title: "Membaca grafik dan ringkasan", description: "Membaca tren performa dari data pesanan.", readTime: "3 menit", content: ["Grafik dan kartu ringkasan disusun dari data transaksi dan katalog.", "Jika rentang yang dipilih belum memiliki transaksi, grafik atau metrik dapat bernilai 0."] },
    ],
  },
  {
    id: "products",
    title: "Kelola Produk",
    description: "Mengatur katalog dan ketersediaan produk",
    icon: "▧",
    color: "orange",
    guides: [
      { id: "product-add", title: "Menambahkan produk baru", description: "Lengkapi informasi produk agar tampil di katalog.", readTime: "4 menit", content: ["Buka menu Kelola Produk dan pilih Tambah Produk.", "Isi nama, deskripsi, kategori, harga, stok, dan gambar produk. Periksa kembali informasi sebelum menyimpan.", "Simpan sebagai draft untuk melanjutkan nanti, atau publikasikan agar produk tampil di toko."] },
      { id: "product-edit", title: "Memperbarui informasi produk", description: "Ubah detail produk yang sudah ada.", readTime: "3 menit", content: ["Cari produk melalui kolom pencarian atau filter kategori dan status.", "Buka aksi Edit pada produk yang ingin diperbarui. Perubahan harga, stok, gambar, dan deskripsi dapat disimpan dari formulir yang sama.", "Periksa status produk setelah menyimpan untuk memastikan visibilitasnya sesuai."] },
      { id: "product-stock", title: "Mengatur stok dan status produk", description: "Pastikan ketersediaan produk selalu akurat.", readTime: "2 menit", content: ["Perbarui stok ketika menerima informasi persediaan terbaru.", "Produk yang tidak tersedia dapat ditandai habis atau disembunyikan sementara dari katalog.", "Tinjau perubahan stok secara berkala agar informasi yang terlihat pelanggan tetap akurat."] },
    ],
  },
  {
    id: "orders",
    title: "Kelola Pesanan",
    description: "Memproses pesanan pelanggan",
    icon: "▤",
    color: "blue",
    guides: [
      { id: "order-process", title: "Memproses pesanan masuk", description: "Langkah awal menangani pesanan baru.", readTime: "3 menit", content: ["Buka Kelola Pesanan untuk melihat daftar pesanan terbaru.", "Periksa produk, jumlah, alamat, dan informasi pembayaran sebelum memproses pesanan.", "Perbarui status pesanan mengikuti langkah pemenuhan yang dilakukan agar pelanggan memperoleh informasi terbaru."] },
      { id: "order-status", title: "Memahami status pesanan", description: "Kenali arti setiap status dalam proses pesanan.", readTime: "2 menit", content: ["Status pesanan menunjukkan tahap pemenuhan saat ini, seperti menunggu, diproses, selesai, atau dibatalkan.", "Pilih status sesuai tindakan yang sudah dilakukan. Jangan menandai pesanan selesai sebelum proses pemenuhan benar-benar tuntas.", "Gunakan filter status untuk menemukan pesanan yang perlu ditindaklanjuti."] },
      { id: "order-detail", title: "Melihat detail dan riwayat pesanan", description: "Temukan informasi pelanggan dan item pesanan.", readTime: "3 menit", content: ["Pilih sebuah baris pesanan untuk membuka ringkasan detail.", "Tinjau nomor pesanan, tanggal, produk, jumlah, alamat, dan ringkasan pembayaran.", "Jika perlu melakukan perubahan, ikuti prosedur operasional toko sebelum memperbarui status."] },
    ],
  },
  {
    id: "feedback",
    title: "Kelola Feedback",
    description: "Meninjau ulasan dan masukan pelanggan",
    icon: "♡",
    color: "pink",
    guides: [
      { id: "feedback-review", title: "Meninjau feedback pelanggan", description: "Baca rating dan komentar yang masuk.", readTime: "2 menit", content: ["Buka Kelola Feedback untuk meninjau rating, komentar, dan tanggal feedback.", "Gunakan pencarian atau filter untuk menemukan masukan tertentu.", "Tinjau konteks feedback sebelum menentukan tindak lanjut."] },
      { id: "feedback-status", title: "Mengubah status feedback", description: "Atur visibilitas feedback pada website.", readTime: "2 menit", content: ["Buka detail feedback yang ingin ditinjau.", "Pilih tindakan tampilkan atau sembunyikan sesuai kebijakan moderasi.", "Periksa kembali status setelah tindakan berhasil dilakukan."] },
      { id: "feedback-response", title: "Menindaklanjuti masukan pelanggan", description: "Gunakan feedback sebagai masukan layanan.", readTime: "3 menit", content: ["Kelompokkan masukan berdasarkan topik seperti produk, kualitas, atau pengiriman.", "Bagikan masukan yang relevan kepada tim terkait dan catat tindak lanjut sesuai proses internal.", "Hindari membagikan informasi pribadi pelanggan di luar kanal yang berwenang."] },
    ],
  },
  {
    id: "content",
    title: "Kelola Konten",
    description: "Memperbarui informasi website Fluvia",
    icon: "▣",
    color: "purple",
    guides: [
      { id: "content-update", title: "Memperbarui informasi website", description: "Edit konten beranda dan halaman informasi.", readTime: "4 menit", content: ["Buka Kelola Konten, kemudian pilih bagian website yang ingin diperbarui seperti Beranda, Informasi Usaha, atau Informasi Pengiriman.", "Pilih konten dari daftar lalu buka Edit. Perbarui judul, deskripsi, dan isi konten.", "Simpan sebagai draft untuk ditinjau kemudian atau publikasikan perubahan. Gunakan pratinjau untuk melihat gambaran tampilan konten."] },
      { id: "content-faq", title: "Menambah FAQ dan testimoni", description: "Buat jawaban panduan dan tampilkan pengalaman pelanggan.", readTime: "3 menit", content: ["Pilih kategori FAQ atau Testimoni di Kelola Konten.", "Tambahkan konten baru dan isi judul serta teks yang sesuai.", "Simpan draft untuk ditinjau atau publikasikan agar konten tersedia di website."] },
      { id: "content-publish", title: "Mengelola status publikasi", description: "Atur apakah konten terlihat di website.", readTime: "2 menit", content: ["Konten berstatus Dipublikasikan dapat ditampilkan di website.", "Gunakan Sembunyikan untuk menarik konten tanpa menghapusnya. Konten dapat ditampilkan kembali.", "Draft tersimpan untuk pengeditan lebih lanjut dan tidak langsung dipublikasikan."] },
    ],
  },
  {
    id: "reports",
    title: "Laporan Penjualan",
    description: "Melihat ringkasan penjualan dan transaksi",
    icon: "▤",
    color: "teal",
    guides: [
      { id: "report-overview", title: "Membaca laporan penjualan", description: "Kenali ringkasan metrik dan grafik laporan.", readTime: "3 menit", content: ["Laporan Penjualan menampilkan nilai penjualan, total pesanan, jumlah produk terjual, dan rata-rata pesanan.", "Grafik tren dan ringkasan kategori membantu melihat distribusi penjualan.", "Jika belum ada transaksi pada periode yang dipilih, semua nilai akan menunjukkan 0 dan tabel transaksi akan kosong."] },
      { id: "report-filter", title: "Memfilter laporan", description: "Pilih periode dan kategori untuk analisis.", readTime: "2 menit", content: ["Pilih periode, tahun, kategori, dan status pesanan yang ingin ditinjau.", "Pilih rentang tanggal untuk menentukan periode laporan secara spesifik.", "Tekan Terapkan Filter untuk memperbarui tampilan, atau Reset Filter untuk mengembalikan pilihan awal."] },
      { id: "report-export", title: "Mengekspor laporan", description: "Simpan atau cetak ringkasan laporan.", readTime: "2 menit", content: ["Gunakan Preview untuk meninjau ringkasan sebelum menyimpan.", "Export Excel mengunduh data dalam format CSV yang dapat dibuka di aplikasi spreadsheet.", "Export PDF membuka dialog cetak browser. Pilih opsi simpan sebagai PDF untuk membuat berkas."] },
    ],
  },
];

const prototypeDetails: Record<string, { description: string; titles: string[] }> = {
  dashboard: { description: "Memahami ringkasan performa dan prioritas operasional.", titles: ["Cara membaca KPI dashboard", "Menggunakan filter periode", "Memahami grafik penjualan dan pesanan"] },
  products: { description: "Mengatur katalog, informasi produk, dan persediaan.", titles: ["Menambahkan produk baru", "Mengubah atau menonaktifkan produk", "Mengelola stok dan batas minimum"] },
  orders: { description: "Memproses pesanan pelanggan secara tepat dan terstruktur.", titles: ["Melihat dan memeriksa pesanan masuk", "Memperbarui status pesanan", "Menangani pesanan dibatalkan"] },
  feedback: { description: "Meninjau rating dan komentar dari pelanggan.", titles: ["Melihat feedback pelanggan", "Memahami rating dan komentar", "Mengelola feedback"] },
  content: { description: "Menjaga informasi website Customer tetap relevan.", titles: ["Memperbarui informasi website", "Mengelola banner", "Memperbarui FAQ dan konten lainnya"] },
  reports: { description: "Menganalisis dan mengekspor laporan penjualan.", titles: ["Melihat laporan penjualan", "Menggunakan filter laporan", "Mengunduh atau mengekspor laporan"] },
};

const guideCorrections: Record<string, Pick<Guide, "description" | "content">> = {
  "dashboard-kpi": { description: "Memahami metrik dari transaksi backend.", content: ["Dashboard mengambil ringkasan pesanan, pembayaran, stok, dan feedback dari backend.", "Nilai 0 berarti belum ada data pada periode terpilih atau backend belum menerima transaksi."] },
  "dashboard-filter": { description: "Memfilter ringkasan dashboard.", content: ["Pilih periode atau masukkan tanggal awal dan akhir, lalu terapkan filter.", "Dashboard mengambil ulang ringkasan dari backend untuk rentang tanggal tersebut."] },
  "dashboard-trend": { description: "Membaca tren berdasarkan data pesanan.", content: ["Grafik dan kartu dashboard dihitung dari pesanan, pembayaran terverifikasi, katalog, dan feedback.", "Jika belum ada data dalam rentang yang dipilih, grafik dapat kosong atau bernilai 0."] },
  "product-add": { description: "Tambahkan produk ke katalog backend.", content: ["Buka Kelola Produk dan pilih Tambah Produk.", "Isi nama, kategori, deskripsi, harga, stok, satuan, batas stok minimum, minimum pembelian, dan kelipatan jumlah.", "Setelah disimpan, produk aktif tampil di katalog customer dan riwayat stok tercatat."] },
  "product-edit": { description: "Ubah produk yang tersimpan di backend.", content: ["Cari produk melalui pencarian atau filter, lalu pilih Edit untuk mengubah datanya.", "Penyimpanan memperbarui katalog dan menggunakan revisi data agar perubahan yang bersamaan tidak menimpa stok/harga terbaru."] },
  "product-stock": { description: "Perbarui stok produk dan batas stok minimum.", content: ["Buka Edit pada produk lalu perbarui stok dan batas stok minimum. Batas stok minimum berbeda dari minimum pembelian.", "Simpan untuk memperbarui katalog, dashboard, dan riwayat mutasi stok."] },
  "order-process": { description: "Memproses pesanan yang tersimpan di backend.", content: ["Buka Kelola Pesanan dan gunakan pencarian atau filter status untuk meninjau daftar backend.", "Periksa data pelanggan, detail item, total, dan jumlah pembayaran terverifikasi sebelum mengubah status."] },
  "order-status": { description: "Memperbarui tahap pesanan dengan aturan backend.", content: ["Gunakan tindakan status pada pesanan untuk mengonfirmasi pesanan, memverifikasi pembayaran, melanjutkan proses, atau membatalkan sebelum pembayaran terverifikasi.", "Backend menolak perubahan yang melanggar urutan proses dan menyimpan aktivitas admin."] },
  "order-detail": { description: "Meninjau status dan riwayat pesanan.", content: ["Buka pesanan untuk melihat data pelanggan, item, pembayaran, dan status terkini.", "Pembatalan tersedia sesuai aturan pembayaran dan akan mengembalikan stok yang telah dipesan."] },
  "feedback-status": { description: "Membaca rating dan komentar.", content: ["Buka Kelola Feedback untuk melihat rating dan komentar pada daftar.", "Pilih feedback untuk meninjau detailnya."] },
  "feedback-response": { description: "Meninjau dan mengelola feedback backend.", content: ["Buka detail feedback untuk meninjau rating, komentar, izin publikasi, dan tanggal masuk.", "Ubah status atau hapus feedback; hanya feedback ditinjau dengan persetujuan yang dapat dipublikasikan."] },
  "content-update": { description: "Mengubah konten website yang tersimpan.", content: ["Buka Kelola Konten dan pilih section website yang ingin diperbarui.", "Simpan perubahan sebagai draft di backend, lalu pratinjau dan publikasikan agar tampil pada website customer."] },
  "content-faq": { description: "Mengubah banner beranda.", content: ["Buka Kelola Konten, pilih Banner Utama, lalu pilih Edit pada banner yang ingin diubah.", "Perbarui informasi atau gambar, lalu simpan draft atau tinjau perubahan."] },
  "content-publish": { description: "Mempublikasikan konten ke website customer.", content: ["Pilih FAQ atau section lain di Kelola Konten dan ubah kolom yang tersedia.", "Simpan draft, tinjau pratinjau, lalu pilih Publikasikan. Perubahan mengambil revisi terbaru backend dan terlihat pada halaman publik."] },
  "report-overview": { description: "Melihat ringkasan transaksi backend.", content: ["Laporan Penjualan mengambil pesanan dari backend untuk menghitung total penjualan, pesanan, produk terjual, dan kategori.", "Pesanan dibatalkan tetap terlihat pada rincian, tetapi tidak dihitung sebagai penjualan."] },
  "report-filter": { description: "Pilih periode dan kategori untuk analisis.", content: ["Pilih jenis laporan, tahun, periode, kategori, dan status pesanan yang ingin ditinjau.", "Untuk rentang tanggal, isi tanggal mulai dan akhir. Tekan Buat Laporan, atau Reset Filter untuk mengembalikan pilihan awal."] },
};

const commonCategories = guideCategories.map((category) => ({
  ...category,
  description: prototypeDetails[category.id].description,
  guides: category.guides.map((guide, index) => ({ ...guide, ...guideCorrections[guide.id], title: prototypeDetails[category.id].titles[index] })),
}));

const superCategories: GuideCategory[] = [
  {
    id: "accounts", title: "Kelola Akun Admin", description: "Mengatur akun, status, dan akses Admin.", icon: "", color: "",
    guides: [
      { id: "account-edit", title: "Menambahkan dan mengubah akun Admin", description: "Mengelola akun login Admin.", readTime: "2 menit", content: ["Buka Kelola Akun Admin, lalu pilih Tambah Admin atau buka Detail dan pilih Edit Admin.", "Isi nama, email, status aktif, dan password awal/perubahan jika diperlukan. Perubahan tersimpan di backend."] },
      { id: "account-status", title: "Mengaktifkan atau menonaktifkan akun", description: "Mengubah akses login Admin.", readTime: "2 menit", content: ["Buka detail akun dan pilih Edit Admin, kemudian ubah status dan simpan.", "Akun nonaktif tidak dapat login; sesi yang masih berlaku dicabut oleh backend."] },
      { id: "account-access", title: "Mengatur akses Admin", description: "Informasi peran dan akses akun.", readTime: "1 menit", content: ["Admin menggunakan fitur operasional. Superadmin memiliki akses ke fitur Admin serta pengelolaan akun, pengaturan, aktivitas, dan backup."] },
    ],
  },
  {
    id: "activity", title: "Monitoring Aktivitas", description: "Meninjau jejak aktivitas pengelolaan oleh Admin.", icon: "", color: "",
    guides: [
      { id: "activity-view", title: "Melihat aktivitas Admin", description: "Meninjau jejak perubahan sistem.", readTime: "2 menit", content: ["Buka Monitoring Aktivitas untuk melihat tindakan yang tercatat backend. Pilih aktivitas untuk melihat detailnya.", "Riwayat mencakup tindakan yang dicatat dari fitur pengelolaan."] },
      { id: "activity-history", title: "Memeriksa riwayat aktivitas", description: "Melihat detail aktivitas tersimpan.", readTime: "1 menit", content: ["Pilih salah satu aktivitas untuk melihat pelaku, kategori, objek, nilai, dan waktunya."] },
      { id: "activity-filter", title: "Menggunakan filter aktivitas", description: "Mencari aktivitas yang tersimpan di backend.", readTime: "2 menit", content: ["Gunakan pilihan pengguna, kategori, tanggal, atau kolom pencarian untuk menyaring daftar. Pilih Reset Filter untuk menghapus filter."] },
    ],
  },
  {
    id: "settings", title: "Pengaturan Sistem", description: "Mengelola konfigurasi dan pengaturan umum.", icon: "", color: "",
    guides: [
      { id: "settings-config", title: "Mengatur konfigurasi sistem", description: "Meninjau konfigurasi backend.", readTime: "2 menit", content: ["Buka Pengaturan Sistem dan pilih pengaturan yang ingin ditinjau atau diubah.", "Perubahan dikirim dan disimpan pada backend sesuai hak akses Superadmin."] },
      { id: "settings-general", title: "Mengelola pengaturan umum", description: "Mengubah identitas dan kontak usaha.", readTime: "2 menit", content: ["Pilih Informasi Umum, ubah email, WhatsApp, atau alamat, lalu simpan pengaturan.", "Perubahan kontak digunakan oleh halaman publik."] },
    ],
  },
  {
    id: "backup", title: "Backup & Pemulihan", description: "Melindungi dan memulihkan data sistem.", icon: "", color: "",
    guides: [
      { id: "backup-create", title: "Membuat backup data", description: "Membuat salinan database backend.", readTime: "1 menit", content: ["Buka Backup & Pemulihan dan pilih Buat Backup.", "Backup tersimpan di backend dan dapat diunduh atau diuji integritasnya."] },
      { id: "backup-history", title: "Melihat riwayat backup", description: "Meninjau backup yang tersedia.", readTime: "1 menit", content: ["Buka Backup & Pemulihan untuk melihat tanggal, ukuran, dan jenis backup yang tersimpan.", "Pilih Uji untuk memeriksa integritas salinan atau Unduh untuk menyimpannya."] },
      { id: "backup-restore", title: "Melakukan pemulihan data", description: "Memahami batas pemulihan backup.", readTime: "1 menit", content: ["Halaman ini menyediakan pembuatan, unduhan, dan uji integritas backup.", "Pemulihan database aktif tetap dilakukan melalui prosedur operasional backend."] },
    ],
  },
];

const iconPaths: Record<string, string[]> = {
  dashboard: ["M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"],
  products: ["M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z", "M4 7.5l8 4.5 8-4.5M12 12v9"],
  orders: ["M3 4h2l2.1 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L20 8H6", "M9 20h.01M17 20h.01"],
  feedback: ["M4 5h16v11H8l-4 4z", "M8 9h8M8 12h5"],
  content: ["M4 20l4.2-1 10.7-10.7a2.1 2.1 0 0 0-3-3L5.2 16z", "M14.5 6.5l3 3"],
  reports: ["M5 20V10M12 20V4M19 20v-7"],
  accounts: ["M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M22 20v-2a4 4 0 0 0-3-3.87M16 2.13a4 4 0 0 1 0 7.75"],
  activity: ["M3 12h4l2-7 4 14 2-7h6"],
  settings: ["M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", "M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1z"],
  backup: ["M12 20a8 8 0 1 0-7.4-5", "M3 20v-6h6", "M12 8v5l3 2"],
  search: ["M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16z", "m21 21-4.35-4.35"],
  arrow: ["M5 12h14M13 6l6 6-6 6"],
  chevron: ["m8 10 4 4 4-4"],
  help: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M9.5 9a2.7 2.7 0 1 1 4.2 2.2c-1.2.8-1.7 1.3-1.7 2.8M12 18h.01"],
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name].map((path) => <path key={path} d={path} />)}</svg>;
}

export default function InformationCenter({ isSuperadmin }: { isSuperadmin: boolean }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "admin" | "super">("all");
  const [openCategory, setOpenCategory] = useState("dashboard");
  const [selected, setSelected] = useState<{ category: GuideCategory; guide?: Guide } | null>(null);
  const [showSupport, setShowSupport] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const normalizedQuery = query.trim().toLocaleLowerCase("id");
  const categories = [...commonCategories, ...(isSuperadmin ? superCategories : [])].filter((category) => {
    const isSpecial = superCategories.some((item) => item.id === category.id);
    const matchesRole = !isSuperadmin || filter === "all" || (filter === "super" ? isSpecial : !isSpecial);
    const text = `${category.title} ${category.description} ${category.guides.map((guide) => `${guide.title} ${guide.description} ${guide.content.join(" ")}`).join(" ")}`.toLocaleLowerCase("id");
    return matchesRole && normalizedQuery.split(/\s+/).every((word) => text.includes(word));
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        setSelected(null);
        setShowSupport(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <section className={styles.page} aria-label={`Pusat Informasi ${isSuperadmin ? "Super Admin" : "Admin"}`}>
      <header className={styles.hero}>
        <div className={styles.eyebrow}>PUSAT BANTUAN FLUVIA</div>
        <h1>Pusat Informasi {isSuperadmin ? "Super Admin" : "Admin"}</h1>
        <p>Temukan panduan penggunaan sistem dan jawaban yang Anda perlukan untuk mengelola Fluvia dengan lebih efektif.</p>
        <label className={styles.searchBox}>
          <Icon name="search" />
          <input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari panduan, fitur, atau topik..." aria-label="Cari panduan" />
          <kbd>⌘ K</kbd>
        </label>
        <div className={styles.popular}>
          <span>Pencarian populer:</span>
          {["Kelola stok", "Status pesanan", "Ekspor laporan"].map((term) => <button type="button" key={term} onClick={() => { setQuery(term); searchRef.current?.focus(); }}>{term}</button>)}
        </div>
      </header>
      <div className={styles.body}>
        <div className={styles.sectionHeader}>
          <div><h2>Jelajahi panduan</h2><p>Pilih kategori sesuai kebutuhan Anda</p></div>
          {isSuperadmin && <div className={styles.filters} aria-label="Filter kategori panduan">
            {([["all", "Semua"], ["admin", "Panduan Admin"], ["super", "Khusus Super Admin"]] as const).map(([value, label]) => <button type="button" key={value} className={filter === value ? styles.activeFilter : ""} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
          </div>}
        </div>
        <div className={styles.categoryGrid} aria-live="polite">
          {categories.map((category) => {
            const expanded = openCategory === category.id;
            return <section key={category.id} className={`${styles.categoryCard} ${expanded ? styles.expanded : ""}`}>
              <button type="button" className={styles.categoryHeader} aria-expanded={expanded} onClick={() => setOpenCategory(expanded ? "" : category.id)}>
                <span className={styles.categoryIcon}><Icon name={category.id} /></span>
                <span className={styles.categoryTitle}><strong>{category.title}</strong><small>{category.description}</small><em>{category.guides.length} panduan</em></span>
                <span className={styles.chevron}><Icon name="chevron" size={17} /></span>
              </button>
              {expanded && <div className={styles.guideList}>
                {category.guides.map((guide, index) => <button type="button" key={guide.id} className={styles.guideLink} onClick={() => setSelected({ category, guide })}><span>{index + 1}</span>{guide.title}<Icon name="arrow" size={14} /></button>)}
                <button type="button" className={styles.readAll} onClick={() => setSelected({ category })}>Baca semua panduan <Icon name="arrow" size={15} /></button>
              </div>}
            </section>;
          })}
        </div>
        {categories.length === 0 && <p className={styles.noResults}>Tidak ada panduan yang cocok. Coba kata kunci atau filter lain.</p>}
        <section className={styles.support}>
          <span className={styles.supportIcon}><Icon name="help" size={26} /></span>
          <div><strong>Masih membutuhkan bantuan?</strong><p>Hubungi tim dukungan untuk pertanyaan yang belum tersedia di panduan.</p></div>
          <button type="button" onClick={() => setShowSupport(true)}>Hubungi Dukungan</button>
        </section>
      </div>
      {selected && <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        <article className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="guide-title">
          <button type="button" className={styles.closeButton} aria-label="Tutup panduan" onClick={() => setSelected(null)}>×</button>
          <div className={styles.dialogHeader}><span className={styles.categoryIcon}><Icon name={selected.category.id} /></span><div><span className={styles.dialogMeta}>PANDUAN FLUVIA</span><h2 id="guide-title">{selected.category.title}{selected.guide ? ` — ${selected.guide.title}` : ""}</h2></div></div>
          <div className={styles.dialogIntro}><div><strong>Tujuan fitur</strong><p>{selected.category.description}</p></div><div><strong>Fungsi utama</strong><p>{selected.guide?.description ?? "Panduan penggunaan menu dan fitur yang tersedia."}</p></div></div>
          <h3>Langkah penggunaan</h3>
          {(selected.guide ? [selected.guide] : selected.category.guides).map((guide, index) => <div className={styles.dialogStep} key={guide.id}><span>{index + 1}</span><div><strong>{guide.title}</strong>{guide.content.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</div></div>)}
          <button type="button" className={styles.dialogDone} onClick={() => setSelected(null)}>Kembali ke Pusat Informasi</button>
        </article>
      </div>}
      {showSupport && <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) setShowSupport(false); }}>
        <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="support-title">
          <button type="button" className={styles.closeButton} aria-label="Tutup dukungan" onClick={() => setShowSupport(false)}>×</button>
          <span className={styles.supportIcon}><Icon name="help" size={26} /></span>
          <h2 id="support-title">Hubungi Dukungan</h2>
          <p>Untuk bantuan terkait akses atau pengelolaan website, hubungi pengelola sistem melalui kanal dukungan internal yang digunakan oleh tim Anda.</p>
          <button type="button" className={styles.dialogDone} onClick={() => setShowSupport(false)}>Mengerti</button>
        </section>
      </div>}
    </section>
  );
}
