export type PaymentMethod = "lunas" | "dp";

export interface CustomerData {
  nama: string;
  whatsapp: string;
  alamat: string;
  kota: string;
  provinsi: string;
  area: "Pulau Jawa" | "Luar Pulau Jawa";
  catatan: string;
}

export function normalizeOrderNumber(value: string) {
  return value.replace(/[\s#]/g, "").toUpperCase();
}

export function normalizeWhatsApp(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  if (!digits.startsWith("62")) digits = `62${digits}`;
  return digits;
}
