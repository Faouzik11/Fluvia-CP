import { SITE } from "./config";
import type { PesananInput } from "./types";

/** Ubah 0812..., +62812..., 812... menjadi 62812... */
export function normalizeWa(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  if (digits.startsWith("8")) return "62" + digits;
  return digits;
}

/** Template pesan otomatis yang dikirim ke WhatsApp Business mitra */
export function buildWaMessage(kode: string, data: PesananInput): string {
  const baris = [
    `Halo ${SITE.name}, saya ingin memesan bibit.`,
    "",
    `Kode pesanan: ${kode}`,
    `Nama: ${data.nama}`,
    `No. WhatsApp: ${data.wa}`,
    `Alamat: ${data.alamat}`,
    `Ukuran bibit: ${data.ukuran}`,
    `Jumlah: ${data.jumlah} ekor`,
  ];
  if (data.catatan && data.catatan.trim()) {
    baris.push(`Catatan: ${data.catatan.trim()}`);
  }
  return baris.join("\n");
}

export function buildWaUrl(kode: string, data: PesananInput): string {
  return `https://wa.me/${SITE.waNumber}?text=${encodeURIComponent(buildWaMessage(kode, data))}`;
}