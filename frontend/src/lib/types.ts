export type StokStatus = "tersedia" | "menipis" | "habis";

export interface Bibit {
  id: string;
  jenis: string;
  ukuran: string;
  stok: number;
  status: StokStatus;
}

export type PesananStatus = "baru" | "diproses" | "dikirim" | "selesai";

/** Data yang diisi customer di form pemesanan */
export interface PesananInput {
  nama: string;
  wa: string;
  alamat: string;
  ukuran: string;
  jumlah: number;
  catatan?: string;
}

/** Data yang ditampilkan di halaman status pemesanan */
export interface PesananRingkas {
  id: string;
  nama: string;
  jumlah: number;
  status: PesananStatus;
}

export interface Faq {
  tanya: string;
  jawab: string;
  kategori?: string;
}

/** Kartu produk di halaman beranda (turunan dari Bibit + info jual) */
export interface ProdukBibit {
  id: string;
  nama: string;
  latin: string;
  ukuran: string;
  /** harga per ekor dalam rupiah */
  harga: number;
  stok: number;
  status: StokStatus;
  /** label kecil di sudut gambar, mis. "Populer" */
  badge?: string;
  kategori?: string;
  keteranganStok?: string;
}

export interface Testimoni {
  nama: string;
  asal: string;
  isi: string;
}

export interface LangkahPesan {
  judul: string;
  isi: string;
}

export type KategoriProduk = "Bibit" | "Pakan" | "Vitamin" | "Obat Ikan";

export interface Produk {
  id: string;
  nama: string;
  kategori: KategoriProduk;
  spesifikasi: string;
  stok: number;
  satuanStok: string;
  satuanHarga: string;
  harga: number;
  minimum: number;
  step: number;
  img?: string;
  deskripsi?: string[];
  kegunaan?: string[];
  aturanPakaiLabel?: string;
  aturanPakai?: string[];
  grosir?: boolean;
  luarJawa?: boolean;
}

export type TahapPesanan = 1 | 2 | 3 | 4 | 5 | 6;
export type StatusPembayaran = "belum_dikonfirmasi" | "menunggu_verifikasi" | "lunas";

export interface ItemStatus {
  nama: string;
  spesifikasi: string;
  jumlah: number;
  satuan: string;
  img?: string;
}

export interface PesananDetail {
  nomor: string;
  tanggal: string;
  tahap: TahapPesanan;
  konfirmasiDikirim: boolean;
  statusPembayaran: StatusPembayaran;
  total: number;
  terverifikasi: number;
  items: ItemStatus[];
}
