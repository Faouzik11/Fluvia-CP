// Data tampilan lokal dipakai sebagai fallback konten; transaksi dan katalog utama dibaca dari backend.
import type {
  Faq,
  LangkahPesan,
  PesananStatus,
  StokStatus,
  Produk,
  KategoriProduk,
} from "./types";

export const DESKRIPSI_KATEGORI_PRODUK: Record<KategoriProduk, string> = {
  Bibit: "Bibit ikan patin berkualitas dari kolam mitra FLUVIA. Ukuran seragam, sehat, dan siap dipelihara dengan kemasan pengiriman yang aman.",
  Pakan: "Pakan berkualitas untuk mendukung pertumbuhan ikan patin dengan kandungan nutrisi seimbang dan kemasan yang mudah disimpan.",
  Vitamin: "Suplementasi vitamin untuk membantu menjaga daya tahan tubuh, pertumbuhan, dan kesehatan ikan patin.",
  "Obat Ikan": "Produk perawatan ikan untuk membantu mengatasi masalah kesehatan kolam dan menjaga kondisi ikan tetap optimal.",
};

export const BIBIT_PATIN: Produk = { id: "bibit-patin-3-5-inci", nama: "Bibit Patin 3/5 Inci", kategori: "Bibit", spesifikasi: "Ukuran 3/5 inci", stok: 1000000, satuanStok: "ekor", satuanHarga: "ekor", harga: 90, minimum: 20000, step: 20000, grosir: true, luarJawa: true, img: "/images/products/Bibit Ikan.jpeg" };

export function clampProductQuantity(product: Produk, quantity: number) {
  if (product.stok < product.minimum) return product.minimum;
  const maximumSteps = Math.floor((product.stok - product.minimum) / product.step);
  const requestedSteps = Math.round((quantity - product.minimum) / product.step);
  const steps = Math.max(0, Math.min(maximumSteps, requestedSteps));
  return product.minimum + steps * product.step;
}

export function isValidBibitQuantity(id: string, quantity: number) {
  const product = PRODUK.find((item) => item.id === id && item.kategori === "Bibit");
  return !product || (Number.isInteger(quantity) && quantity >= product.minimum && quantity <= product.stok && (quantity - product.minimum) % product.step === 0);
}

export function isOverAvailableStock(id: string, quantity: number) {
  const product = PRODUK.find((item) => item.id === id && (item.kategori === "Pakan" || item.kategori === "Obat Ikan"));
  return product !== undefined && quantity > product.stok;
}

export const PRODUK: Produk[] = [
  BIBIT_PATIN,
  {
    id: "sanders-artemia-cysts",
    nama: "Sanders Great Salt Lake Artemia Cysts – Pakan Alami Larva Ikan & Udang",
    kategori: "Pakan",
    spesifikasi: "Artemia cysts · kaleng vakum",
    stok: 50,
    satuanStok: "kaleng",
    satuanHarga: "kaleng",
    harga: 750000,
    minimum: 1,
    step: 1,
    img: "/images/products/sanders-artemia-cysts.jpeg",
    deskripsi: [
      "Telur/kista udang renik (Artemia salina) kering pilihan asal Great Salt Lake, Utah, Amerika Serikat.",
      "Memiliki tingkat daya tetas (hatching rate) yang tinggi dan ukuran nauplii (larva Artemia) yang kecil, sehingga mudah dimakan oleh bukaan mulut larva ikan yang baru menetas.",
      "Kaya akan protein tinggi serta asam lemak esensial alami yang sangat dibutuhkan untuk masa awal pertumbuhan benih.",
      "Dikemas dalam kaleng vakum kedap udara untuk menjaga daya tetas kista tetap optimal.",
    ],
    kegunaan: [
      "Sebagai pakan alami utama untuk larva atau burayak ikan air tawar maupun air laut (lele, patin, gurame, koi, cupang, guppy, kerapu, bandeng) setelah cadangan kuning telurnya habis.",
      "Sebagai pakan alami untuk larva udang (benur) pada fase awal pemeliharaan di hatchery.",
      "Meningkatkan daya tahan tubuh (survival rate) dan mempercepat pertumbuhan benih di fase kritis awal kehidupan.",
    ],
    aturanPakaiLabel: "Cara Penetasan & Pemberian (Sesuai Standar Pabrik)",
    aturanPakai: [
      "Persiapan air: siapkan wadah penetasan berisi air tawar bersih, tambahkan garam ikan non-yodium sebanyak 25–30 gram per 1 liter air (salinitas sekitar 25–30 ppt), dan jaga pH air di kisaran 8.0–8.5.",
      "Penebaran kista: masukkan kista Artemia dengan dosis sekitar 1–2 gram per 1 liter air.",
      "Aerasi & pencahayaan: pasang aerator dengan gelembung udara kencang dari dasar wadah agar kista terus berputar dan tidak mengendap. Berikan pencahayaan yang cukup dan jaga suhu air ideal 26–28°C.",
      "Pemanenan (setelah 18–24 jam): matikan aerasi dan diamkan selama 5–10 menit. Cangkang kista kosong akan mengapung, sedangkan nauplii Artemia berkumpul di dasar wadah.",
      "Pemberian ke ikan: saring nauplii menggunakan saringan halus (plankton net), bilas dengan air tawar bersih untuk menghilangkan sisa garam, lalu berikan langsung ke burayak ikan.",
    ],
  },
  {
    id: "inve-nrd-5-8",
    nama: "INVE NRD 5/8 (Fish Hatchery Diet - 3 kg) – Pakan Larva & Benih Ikan Premium",
    kategori: "Pakan",
    spesifikasi: "Micro-pellet · kemasan 3 kg",
    stok: 50,
    satuanStok: "pak",
    satuanHarga: "pak",
    harga: 700000,
    minimum: 1,
    step: 1,
    img: "/images/products/inve-nrd-5-8.jpeg",
    deskripsi: [
      "Pakan buatan mikro (micro-pellet) kualitas tinggi produksi INVE Aquaculture dengan ukuran butiran 500–800 mikron.",
      "Diformulasikan khusus sebagai pakan pendamping (co-feeding diet) untuk pemeliharaan larva dan benih ikan (juveniles).",
      "Kandungan nutrisi lengkap berprotein tinggi (protein min. 55%, lemak/lipid min. 9%, serat maks. 1,9%, kadar air maks. 8%).",
      "Terbuat dari protein laut, tepung sereal, protein nabati, minyak ikan, lesitin, ragi, alga, vitamin, mineral, dan antioksidan.",
      "Kemasan aluminium foil kedap udara 3 kg dilengkapi oxygen absorber untuk menjaga kesegaran pakan.",
    ],
    kegunaan: [
      "Sebagai pakan pendamping selama fase pemberian pakan alami (rotifera & Artemia) untuk melatih larva/benih ikan beralih ke pakan buatan (weaning).",
      "Mempercepat pertumbuhan dan meningkatkan kelulushidupan larva serta benih ikan seperti kerapu, kakap, bandeng, lele, patin, koi, dan ikan hias lainnya.",
      "Mudah dicerna dan tidak mudah mengotori atau mengeruhkan air kolam pembenihan.",
    ],
    aturanPakaiLabel: "Aturan Pakai & Penyimpanan (Sesuai Petunjuk Kemasan)",
    aturanPakai: [
      "Dosis pemberian: berikan pakan sebanyak 7–10% dari total bobot biomassa ikan per hari, dibagi ke beberapa kali pemberian sesuai umur larva (umumnya 16–35 hari) atau ukuran bukaan mulut ikan.",
      "Simpan di tempat kering dan sejuk (suhu maksimal 25°C). Untuk penyimpanan optimal, simpan di kulkas/pendingin (suhu maksimal 5°C).",
      "Setelah kemasan dibuka, sebaiknya pakan dihabiskan dalam waktu 1 bulan. Tutup kembali kemasan dengan rapat setiap selesai digunakan.",
    ],
  },
  {
    id: "inve-eg-artemia",
    nama: "INVE EG Artemia (Advanced Processing) – Pakan Alami Larva Ikan & Udang",
    kategori: "Pakan",
    spesifikasi: "Artemia · kaleng vakum",
    stok: 50,
    satuanStok: "kaleng",
    satuanHarga: "kaleng",
    harga: 700000,
    minimum: 1,
    step: 1,
    img: "/images/products/inve-eg-artemia.jpeg",
    deskripsi: [
      "Telur/kista Artemia salina pilihan kelas premium produksi INVE Aquaculture dengan teknologi pemrosesan tingkat lanjut (Advanced Processing).",
      "Dilengkapi teknologi SEP-Art untuk memudahkan pemisahan cangkang kista dan D-FENSE untuk biosekuriti tinggi guna meminimalkan risiko kontaminasi bakteri (Vibrio).",
      "Daya tetas (hatching rate) sangat tinggi dan konsisten dengan ukuran nauplii yang seragam.",
      "Dikemas dalam kaleng vakum kedap udara untuk menjaga kualitas serta daya tetas kista tetap optimal.",
    ],
    kegunaan: [
      "Pakan alami berprotein tinggi untuk larva atau burayak ikan air tawar maupun air laut (lele, patin, gurame, koi, cupang, guppy, kerapu, kakap, bandeng) setelah cadangan kuning telurnya habis.",
      "Pakan utama untuk larva udang (benur) pada fase awal pemeliharaan di hatchery.",
      "Meningkatkan daya tahan tubuh (survival rate), menekan risiko penyakit dari pakan, serta mempercepat pertumbuhan benih.",
    ],
    aturanPakaiLabel: "Cara Penetasan & Pemberian (Sesuai Standar Pabrik INVE)",
    aturanPakai: [
      "Persiapan air: isi wadah penetasan dengan air laut atau air tawar yang dicampur garam ikan non-yodium sebanyak 25–30 gram per 1 liter air (salinitas 25–30 ppt) dengan pH 8.0–8.5.",
      "Penebaran kista: masukkan kista EG Artemia dengan dosis sekitar 1–2 gram per 1 liter air.",
      "Aerasi & suhu: pasang aerasi kencang dari dasar wadah agar kista terus berputar dan tidak mengendap, berikan pencahayaan yang cukup, dan jaga suhu air ideal 26–28°C.",
      "Pemanenan (setelah 18–24 jam): matikan aerasi dan diamkan selama 5–10 menit hingga cangkang kista mengapung dan nauplii Artemia berkumpul di bagian bawah wadah.",
      "Pemberian ke ikan: panen nauplii menggunakan saringan halus (plankton net), bilas dengan air bersih agar tidak terlalu asin, lalu berikan langsung pada larva/burayak ikan.",
    ],
  },
  {
    id: "elbayou-50g",
    nama: "ELBAYOU 50g (エルバージュ) – Antibiotik Ikan Premium (Made in Japan)",
    kategori: "Obat Ikan",
    spesifikasi: "Antibiotik ikan · kemasan 50 gram",
    stok: 50,
    satuanStok: "pak",
    satuanHarga: "pak",
    harga: 180000,
    minimum: 1,
    step: 1,
    img: "/images/products/elbayou-50g.jpeg",
    deskripsi: [
      "Obat antibiotik berbentuk granul (butiran halus) warna kuning produksi Riken Vets Pharma Co., Ltd., Jepang.",
      "Mengandung bahan aktif Sodium Nifurstyrenate 10% (setiap 100 gram mengandung 10 gram Sodium Nifurstyrenate).",
      "Diformulasikan untuk pengobatan ikan melalui perendaman/karantina karena cepat larut dan mudah diserap tubuh ikan.",
      "Kemasan aluminium foil kedap cahaya 50 gram membantu menjaga stabilitas kandungan obat.",
    ],
    kegunaan: [
      "Mengobati infeksi bakteri Aeromonas, dengan gejala seperti pendarahan pada kulit, perut kembung/dropsy, sisik berdiri, dan luka/borok.",
      "Mengobati infeksi bakteri Columnaris, dengan gejala busuk insang, busuk sirip, bercak putih, atau mulut berjamur.",
      "Mengatasi dan mencegah infeksi sekunder serta stres pada ikan baru datang atau pascapengiriman.",
    ],
    aturanPakaiLabel: "Cara Pakai & Dosis (Sesuai Standar Pabrik)",
    aturanPakai: [
      "Larutkan obat terlebih dahulu di wadah kecil berisi air sebelum dituangkan merata ke bak/akuarium karantina yang terpisah dari kolam utama. Matikan lampu UV dan lepaskan karbon aktif pada filter selama pengobatan.",
      "Perendaman jangka pendek (4 jam): ikan koi/ikan mas, 5–10 gram per 100 liter air selama 4 jam.",
      "Perendaman jangka panjang (24 jam): ikan koi/ikan mas, 1–2 gram per 100 liter air selama 24 jam.",
      "Ikan hias air tawar tropis berukuran kecil/sensitif: 1 gram per 100 liter air selama 24 jam.",
      "Pastikan aerasi (oksigen) menyala kencang selama proses perendaman.",
      "Setelah durasi pengobatan selesai, ganti 50–100% air dengan air bersih yang sudah diendapkan. Jika ikan belum pulih sepenuhnya, pengobatan dapat diulang setelah jeda pergantian air.",
      "Simpan sisa obat di tempat sejuk dan terlindung dari cahaya matahari langsung.",
    ],
  },
  {
    id: "oxytetracycline-roy",
    nama: "OXYTETRACYCLINE (ROY Aquaculture) – Obat Ikan & Antibiotik Bakteri",
    kategori: "Obat Ikan",
    spesifikasi: "Obat ikan · kemasan standing pouch",
    stok: 50,
    satuanStok: "pak",
    satuanHarga: "pak",
    harga: 150000,
    minimum: 1,
    step: 1,
    img: "/images/products/oxytetracycline-roy.jpeg",
    deskripsi: [
      "Obat antibiotik berbentuk bubuk untuk ikan hias dan ikan budidaya yang bekerja melalui hambatan DNA gyrase pada bakteri.",
      "Membantu mengobati dan mencegah infeksi bakteri gram-negatif maupun gram-positif di lingkungan air.",
      "Dikemas dalam standing pouch foil premium kedap udara untuk menjaga kualitas dan efektivitas antibiotik.",
    ],
    kegunaan: [
      "Mengobati infeksi bakteri Aeromonas hydrophila, Vibrio harveyi, dan Aeromonas salmonicida.",
      "Membantu mengatasi penyakit borok (luka terbuka/ulcer) pada tubuh ikan.",
      "Mengobati infeksi bakteri yang menyebabkan sirip/insang busuk, dropsy (perut kembung), serta warna kemerahan pada badan ikan.",
      "Dapat digunakan untuk mencegah infeksi dan meminimalkan kegagalan saat pemijahan telur atau transportasi ikan jarak jauh.",
    ],
    aturanPakaiLabel: "Aturan Pakai & Dosis (Sesuai Petunjuk Kemasan)",
    aturanPakai: [
      "Perendaman: larutkan 2,5–25 gram obat per 1.000 liter air (atau sesuaikan dengan skala volume akuarium/bak karantina), selama 3 hari berturut-turut.",
      "Oral (dicampur pakan): campurkan 1 gram obat per 2–4 kg pakan secara merata. Sedikit air/perekat pakan dapat digunakan agar obat menempel. Berikan selama 3 hari berturut-turut.",
    ],
  },
  {
    id: "enrofloxacin-roy",
    nama: "ENROFLOXACIN (ROY Aquaculture) – Obat Antibiotik Ikan",
    kategori: "Obat Ikan",
    spesifikasi: "Antibiotik ikan · kemasan standing pouch",
    stok: 50,
    satuanStok: "pak",
    satuanHarga: "pak",
    harga: 150000,
    minimum: 1,
    step: 1,
    img: "/images/products/enrofloxacin-roy.jpeg",
    deskripsi: [
      "Antibiotik golongan Fluoroquinolone yang bekerja melalui hambatan DNA gyrase pada bakteri.",
      "Diformulasikan untuk membantu mengatasi infeksi bakteri berat pada ikan hias maupun ikan budidaya.",
      "Dikemas dalam standing pouch foil kedap cahaya dan udara untuk menjaga stabilitas serta kualitas obat.",
    ],
    kegunaan: [
      "Mengobati infeksi bakteri Aeromonas hydrophila, Vibrio harveyi, dan Aeromonas salmonicida.",
      "Efektif membantu mengatasi penyakit Moncong Putih pada ikan maupun benih ikan.",
    ],
    aturanPakaiLabel: "Aturan Pakai & Dosis (Sesuai Petunjuk Kemasan)",
    aturanPakai: [
      "Perendaman: larutkan 1–2 gram obat per 100 liter air dan lakukan selama 3 hari berturut-turut.",
      "Oral (dicampur pakan): campurkan 1 gram obat per 4 kg pakan secara merata dan berikan selama 3 hari berturut-turut.",
    ],
  },
  {
    id: "chlortetracycline-roy",
    nama: "CHLORTETRACYCLINE (ROY Aquaculture) – Obat Antibiotik Ikan",
    kategori: "Obat Ikan",
    spesifikasi: "Antibiotik ikan · kemasan standing pouch",
    stok: 50,
    satuanStok: "pak",
    satuanHarga: "pak",
    harga: 150000,
    minimum: 1,
    step: 1,
    img: "/images/products/chlortetracycline-roy.jpeg",
    deskripsi: [
      "Obat antibiotik khusus ikan yang bekerja melalui hambatan DNA gyrase pada bakteri.",
      "Efektif membasmi bakteri patogen pada ikan hias maupun ikan budidaya.",
      "Dikemas dalam standing pouch hitam kedap cahaya dan udara untuk menjaga kestabilan kandungan antibiotik.",
    ],
    kegunaan: [
      "Mengobati infeksi bakteri Aeromonas hydrophila, Vibrio harveyi, dan Aeromonas salmonicida.",
      "Membantu mengatasi penyakit borok (luka terbuka) pada tubuh ikan.",
    ],
    aturanPakaiLabel: "Aturan Pakai & Dosis (Sesuai Petunjuk Kemasan)",
    aturanPakai: [
      "Perendaman: larutkan 2,5–25 gram obat per 1.000 liter air dan lakukan selama 3 hari berturut-turut.",
      "Oral (dicampur pakan): campurkan 1 gram obat per 2–4 kg pakan secara merata dan berikan selama 3 hari berturut-turut.",
    ],
  },
  {
    id: "velvet-roy-600ml",
    nama: "OBAT IKAN VELVET (ROY Aquaculture - 600 ml) – Anti Protozoa, Parasit, dan Jamur",
    kategori: "Obat Ikan",
    spesifikasi: "Anti protozoa, parasit, dan jamur · 600 ml",
    stok: 50,
    satuanStok: "botol",
    satuanHarga: "botol",
    harga: 50000,
    minimum: 1,
    step: 1,
    img: "/images/products/velvet-roy-600ml.jpeg",
    deskripsi: [
      "Obat ikan cair kemasan botol 600 ml yang diformulasikan sebagai anti protozoa, parasit, dan jamur.",
      "Cepat larut dan menyebar merata di air untuk membasmi parasit eksternal maupun spora jamur yang menyerang tubuh serta insang ikan.",
      "Cocok digunakan untuk pengobatan maupun karantina ikan hias dan ikan budidaya.",
    ],
    kegunaan: [
      "Mengatasi penyakit Velvet (bintik emas/karat atau lapisan seperti beludru/debu halus pada kulit dan sirip ikan).",
      "Membasmi jamur seperti Saprolegnia pada tubuh, sirip, maupun telur ikan, serta infeksi protozoa dan parasit eksternal seperti White Spot/Ich.",
    ],
    aturanPakaiLabel: "Aturan Pakai & Dosis (Sesuai Petunjuk Kemasan)",
    aturanPakai: [
      "Gunakan sebanyak 1 tutup botol untuk 100 liter air.",
      "Tuangkan secara merata ke dalam akuarium atau bak karantina yang dilengkapi aerasi.",
    ],
  },
];

export function rp(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value).replace(/\s/g, "");
}

export const LANGKAH_STATUS: { judul: string; subteks: string }[] = [
  { judul: "Pesanan Dibuat", subteks: "Pesanan tercatat" },
  { judul: "Konfirmasi Dikirim", subteks: "Belum dikirim" },
  { judul: "Pembayaran Diverifikasi", subteks: "" },
  { judul: "Diproses", subteks: "" },
  { judul: "Siap Dikirim", subteks: "" },
  { judul: "Selesai", subteks: "" },
];

/** Penjualan per ukuran, untuk placeholder grafik */
export const PENJUALAN_PER_UKURAN = [
  { ukuran: "1-2 cm", terjual: 120000 },
  { ukuran: "2-3 cm", terjual: 90000 },
  { ukuran: "3-4 cm", terjual: 30000 },
  { ukuran: "4-5 cm", terjual: 10000 },
];

export const KEUNGGULAN = [
  {
    judul: "Bibit siap panen",
    isi: "Stok selalu siap dengan ukuran yang seragam setiap pekan.",
  },
  {
    judul: "Proses transparan",
    isi: "Update status pesanan bisa dipantau kapan saja, 24/7.",
  },
  {
    judul: "Purna jual terpercaya",
    isi: "Pendampingan teknis budidaya gratis untuk setiap pembeli.",
  },
];

export const LABEL_STOK: Record<StokStatus, string> = {
  tersedia: "siap kirim",
  menipis: "stok terbatas",
  habis: "stok habis",
};

export const LANGKAH_PESAN: LangkahPesan[] = [
  {
    judul: "Tentukan jumlah",
    isi: "Pilih jumlah bibit sesuai kebutuhan kolam Anda.",
  },
  {
    judul: "Lengkapi data",
    isi: "Masukkan kontak dan alamat tujuan pengiriman.",
  },
  {
    judul: "Konfirmasi",
    isi: "Kirim ringkasan pesanan otomatis melalui WhatsApp.",
  },
  {
    judul: "Pesanan diproses",
    isi: "Tim menyiapkan bibit dan jadwal pengiriman.",
  },
];

export const FAQ: Faq[] = [
  { kategori: "Informasi Produk", tanya: "Produk apa saja yang tersedia di Barokah Farm?", jawab: "Barokah Farm menyediakan bibit ikan patin, pakan pelet, vitamin, dan obat ikan." },
  { kategori: "Informasi Produk", tanya: "Berapa ukuran bibit ikan patin yang tersedia?", jawab: "Bibit ikan patin tersedia dalam satu ukuran, yaitu 3/5 inci (0,6 inci)." },
  { kategori: "Informasi Produk", tanya: "Apakah bibit ikan bisa dibeli secara eceran?", jawab: "Jumlah minimum pembelian tercantum pada katalog produk dan dapat berbeda sesuai produk yang dipilih." },
  { kategori: "Informasi Produk", tanya: "Bagaimana cara mengetahui harga produk?", jawab: "Harga produk dapat dilihat melalui katalog dan halaman detail produk pada website Fluvia." },
  { kategori: "Informasi Produk", tanya: "Bagaimana cara mengetahui ketersediaan stok?", jawab: "Informasi stok dapat dilihat pada halaman detail produk dan diperbarui oleh admin." },
  { kategori: "Pemesanan", tanya: "Bagaimana cara melakukan pemesanan?", jawab: "Pilih produk yang diinginkan, masukkan ke keranjang, kemudian lanjutkan ke halaman checkout untuk mengisi informasi pemesanan." },
  { kategori: "Pemesanan", tanya: "Apakah harus membuat akun untuk memesan?", jawab: "Tidak. Pelanggan dapat melakukan pemesanan tanpa harus membuat akun." },
  { kategori: "Pemesanan", tanya: "Apakah jumlah pembelian bisa disesuaikan?", jawab: "Bisa. Jumlah pembelian dapat disesuaikan dengan ketentuan masing-masing produk." },
  { kategori: "Pemesanan", tanya: "Bagaimana cara mengonfirmasi pesanan?", jawab: "Setelah mengisi informasi checkout, pelanggan dapat melanjutkan konfirmasi pesanan melalui WhatsApp admin." },
  { kategori: "Pemesanan", tanya: "Apakah pesanan langsung diproses setelah checkout?", jawab: "Pesanan akan dikonfirmasi terlebih dahulu oleh admin untuk memastikan ketersediaan produk dan detail pemesanan." },
  { kategori: "Pembayaran dan DP", tanya: "Apakah pembayaran bibit ikan harus lunas di awal?", jawab: "Tidak. Pelanggan dapat memilih pembayaran uang muka (DP) atau pembayaran penuh." },
  { kategori: "Pembayaran dan DP", tanya: "Berapa jumlah DP untuk pembelian bibit ikan?", jawab: "DP yang harus dibayarkan sebesar 50% dari total harga pesanan bibit ikan." },
  { kategori: "Pembayaran dan DP", tanya: "Kapan sisa pembayaran harus dilunasi?", jawab: "Sisa pembayaran sebesar 50% dilunasi sesuai kesepakatan antara pelanggan dan admin Barokah Farm." },
  { kategori: "Pembayaran dan DP", tanya: "Apakah bisa melakukan pembayaran secara penuh?", jawab: "Bisa. Pelanggan dapat memilih pembayaran penuh tanpa menggunakan sistem DP." },
  { kategori: "Pembayaran dan DP", tanya: "Bagaimana cara mengonfirmasi pembayaran?", jawab: "Pelanggan dapat mengirimkan bukti pembayaran melalui WhatsApp admin untuk dilakukan pengecekan." },
  { kategori: "Pengiriman dan Packing", tanya: "Apakah Barokah Farm melayani pengiriman ke luar kota?", jawab: "Ya. Barokah Farm melayani pengiriman ke berbagai wilayah sesuai jangkauan layanan." },
  { kategori: "Pengiriman dan Packing", tanya: "Bagaimana sistem pengiriman bibit ikan di Pulau Jawa?", jawab: "Pengiriman bibit ikan dilakukan sampai terminal atau titik jangkauan terdekat dari lokasi pelanggan. Pelanggan mengambil bibit ikan di lokasi tersebut." },
  { kategori: "Pengiriman dan Packing", tanya: "Bagaimana sistem pengiriman bibit ikan ke luar Pulau Jawa?", jawab: "Pengiriman bibit ikan dilakukan melalui jalur udara sampai bandara tujuan. Pelanggan mengambil bibit ikan langsung di bandara tersebut." },
  { kategori: "Pengiriman dan Packing", tanya: "Apakah bibit ikan bisa diantar sampai alamat rumah?", jawab: "Tidak. Bibit ikan tidak diantar langsung ke alamat rumah. Pelanggan mengambilnya di terminal atau titik jangkauan terdekat untuk wilayah Pulau Jawa, dan di bandara tujuan untuk luar Pulau Jawa." },
  { kategori: "Pengiriman dan Packing", tanya: "Bagaimana packing bibit ikan untuk pengiriman luar Pulau Jawa?", jawab: "Bibit ikan mendapatkan tambahan packing box pada bagian luar kemasan untuk memberikan perlindungan selama perjalanan." },
  { kategori: "Pengiriman dan Packing", tanya: "Apakah biaya packing box sudah termasuk biaya pengiriman?", jawab: "Tidak. Packing box untuk pengiriman luar Pulau Jawa dikenakan biaya tambahan di luar biaya pengiriman." },
  { kategori: "Pengiriman dan Packing", tanya: "Apakah pakan, vitamin, dan obat ikan bisa dikirim ke alamat rumah?", jawab: "Ya. Produk pakan pelet, vitamin, dan obat ikan dapat dikirim langsung ke alamat tujuan pelanggan sesuai jangkauan layanan." },
  { kategori: "Pengiriman dan Packing", tanya: "Bagaimana cara menentukan lokasi pengambilan bibit ikan?", jawab: "Lokasi terminal atau bandara tujuan ditentukan berdasarkan wilayah pelanggan dan dikonfirmasi terlebih dahulu melalui WhatsApp admin." },
  { kategori: "Status Pesanan dan Layanan", tanya: "Bagaimana cara mengetahui status pesanan?", jawab: "Pelanggan dapat memeriksa status pesanan menggunakan nomor pesanan melalui website Fluvia." },
  { kategori: "Status Pesanan dan Layanan", tanya: "Apakah pesanan bisa dibatalkan?", jawab: "Pembatalan pesanan dapat dikonsultasikan terlebih dahulu kepada admin melalui WhatsApp." },
  { kategori: "Status Pesanan dan Layanan", tanya: "Bagaimana jika ingin mengubah informasi pesanan?", jawab: "Pelanggan dapat menghubungi admin melalui WhatsApp sebelum pesanan diproses lebih lanjut." },
  { kategori: "Status Pesanan dan Layanan", tanya: "Bagaimana cara menghubungi Barokah Farm?", jawab: "Pelanggan dapat menghubungi admin melalui tombol WhatsApp yang tersedia pada website Fluvia." },
];

export const LABEL_STATUS: Record<PesananStatus, string> = {
  baru: "Baru",
  diproses: "Diproses",
  dikirim: "Dikirim",
  selesai: "Selesai",
};
