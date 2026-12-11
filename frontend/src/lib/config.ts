// Semua teks/kontak yang sering berubah dikumpulkan di sini.
// Kontak dan katalog dikonfirmasi pemilik proyek pada 8 Desember 2026.

export const SITE = {
  name: "Fluvia",
  tagline: "Bibit ikan patin langsung dari peternak lokal",
  description:
    "FLUVIA membantu pemesanan bibit ikan patin dan kebutuhan budidaya dari Barokah Farm di Kota Bekasi.",
  alamat: "Jl. KH Abdul Rozak, Kp. Pedurenan, RT 03/RW 11, Kel. Jatiluhur, Kec. Jatiasih, Kota Bekasi",
  jamOperasional: "Senin – Sabtu, 07.00 – 17.00 WIB",
  /** Nomor WhatsApp Business mitra, format internasional tanpa + atau spasi */
  waNumber: "6282249741795",
};

export const NAV = [
  { label: "Beranda", href: "/" },
  { label: "Produk", href: "/produk" },
  { label: "Pesanan", href: "/pesanan" },
  { label: "Pusat Pelanggan", href: "/pusat-pelanggan" },
];

/** Navigasi ringkas untuk footer */
export const NAV_FOOTER = {
  jelajahi: [
    { label: "Produk bibit", href: "/#produk" },
    { label: "Cara pemesanan", href: "/#cara-pesan" },
  ],
  layanan: [
    { label: "Pesan bibit", href: "/pesanan" },
    { label: "Status pemesanan", href: "/pusat-pelanggan" },
    { label: "Konsultasi budidaya", href: "/#faq" },
    { label: "Pengiriman & garansi", href: "/#faq" },
  ],
};

/** Nomor WA untuk tautan langsung (bukan pesanan) */
export const waHref = `https://wa.me/${SITE.waNumber}`;
