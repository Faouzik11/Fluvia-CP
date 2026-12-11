"use client";

import Link from "next/link";
import { clampProductQuantity, rp } from "../../lib/data";
import { useCart } from "../../lib/cart";
import CartProductImage from "../../components/CartProductImage";
import { usePublicProducts } from "../../lib/products";

export default function KeranjangPage() {
  const { items, total, updateQty, updatePrice, removeItem } = useCart();
  const { products, loading: catalogLoading, error: catalogError } = usePublicProducts();
  const catalogReady = !catalogLoading && !catalogError;
  const invalidQuantity = catalogReady && items.some((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return !product || item.qty < product.minimum || item.qty > product.stok || (item.qty - product.minimum) % product.step !== 0;
  });
  const overStock = catalogReady && items.some((item) => item.qty > (products.find((entry) => entry.id === item.id)?.stok ?? -1));
  const changedPrice = catalogReady && items.some((item) => products.find((entry) => entry.id === item.id)?.harga !== item.harga);

  return (
    <div className="min-h-[60vh] bg-[#fbfbf9] font-[family-name:var(--font-dm)] text-[#10302a]">
      <section className="border-b border-[#dce6e1] bg-[#edf5f0] px-5 py-14 text-center">
        <p className="text-[11px] font-bold tracking-[0.18em] text-[#1d8a6e]">KERANJANG</p>
        <h1 className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-semibold tracking-[-0.03em] sm:text-[44px]">Periksa pesanan Anda</h1>
        <p className="mt-3 text-sm text-[#52675f]">Pastikan produk dan jumlah pesanan sudah sesuai sebelum melanjutkan.</p>
      </section>

      <div className="mx-auto max-w-[1160px] px-5 py-12 pb-24">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-[#dce6e1] bg-white p-10 text-center">
            <h2 className="text-xl font-semibold">Keranjang masih kosong</h2>
            <p className="mt-2 text-sm text-[#52675f]">Pilih produk untuk memulai pesanan Anda.</p>
            <Link href="/produk" className="mt-6 inline-flex rounded-xl bg-[#17604f] px-5 py-3 text-sm font-bold text-white hover:bg-[#124c3f]">Lihat produk</Link>
          </div>
        ) : (
          <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0">
              <div className="mb-4 rounded-xl border border-[#cfe3da] bg-[#edf5f0] px-5 py-4">
                <h2 className="text-sm font-bold">Informasi pengiriman</h2>
                <p className="mt-1 text-xs leading-5 text-[#52675f]">Ongkos dan jadwal pengiriman belum termasuk total. Pengiriman luar Jawa tersedia melalui pesawat dengan kemasan tambahan.</p>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#dce6e1] bg-white">
                {items.map((item, index) => {
                  const product = products.find((p) => p.id === item.id);
                  const minimum = product?.minimum ?? 1;
                  const step = product?.step ?? 1;
                  const maximum = product?.stok;
                  const rowInvalid = catalogReady && (!product || item.qty < minimum || item.qty > (maximum ?? 0) || (item.qty - minimum) % step !== 0);
                  const priceChanged = Boolean(product && product.harga !== item.harga);
                  return (
                    <article key={item.id} className={`flex flex-wrap gap-4 p-5 sm:flex-nowrap ${index ? "border-t border-[#dce6e1]" : ""}`}>
                      <CartProductImage item={item} className="h-24 w-24" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#1d8a6e]">{item.kategori}</p>
                        <h2 className="mt-1 text-base font-semibold">{item.nama}</h2>
                        <p className="mt-1 text-xs text-[#52675f]">{item.keterangan} · {rp(item.harga)}/{item.satuan}</p>
                        <button type="button" onClick={() => removeItem(item.id)} className="mt-4 text-xs font-semibold text-[#ad544e] hover:underline">Hapus</button>
                      </div>
                      <div className="ml-auto text-right">
                        <p className="mb-2 text-xs text-[#52675f]">Jumlah ({item.satuan})</p>
                        <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#cfe3da]">
                          <button type="button" aria-label={`Kurangi jumlah ${item.nama}`} disabled={!catalogReady || rowInvalid || item.qty <= minimum} onClick={() => updateQty(item.id, Math.max(minimum, item.qty - step))} className="h-9 w-9 bg-[#edf5f0] font-bold text-[#17604f] disabled:opacity-40">−</button>
                          <output className="min-w-16 px-2 text-center text-xs font-semibold">{item.qty.toLocaleString("id-ID")}</output>
                          <button type="button" aria-label={`Tambah jumlah ${item.nama}`} disabled={!catalogReady || rowInvalid || (maximum !== undefined && item.qty + step > maximum)} onClick={() => updateQty(item.id, item.qty + step)} className="h-9 w-9 bg-[#edf5f0] font-bold text-[#17604f] disabled:opacity-40">+</button>
                        </div>
                        <p className="mt-2 text-sm font-bold">{rp(item.harga * item.qty)}</p>
                        {rowInvalid && product && <div role="alert" className="mt-2 max-w-64 text-xs text-[#a14848]">
                          {product.stok < minimum ? <p>Stok saat ini belum mencukupi minimum pembelian {minimum.toLocaleString("id-ID")} {item.satuan}. Hapus produk ini atau hubungi Admin.</p> : <><p>Jumlah tidak sesuai. Minimum {minimum.toLocaleString("id-ID")} {item.satuan}, bertambah per {step.toLocaleString("id-ID")} {item.satuan}.</p><button type="button" className="mt-2 font-semibold underline" onClick={() => updateQty(item.id, clampProductQuantity(product, item.qty))}>Sesuaikan jumlah</button></>}
                        </div>}
                        {rowInvalid && !product && <div role="alert" className="mt-2 max-w-64 text-xs text-[#a14848]">Produk ini sudah tidak tersedia. Hapus dari keranjang untuk melanjutkan.</div>}
                        {product && priceChanged && <div role="alert" className="mt-2 max-w-64 text-xs text-[#a14848]">
                          <p>Harga berubah dari {rp(item.harga)} menjadi {rp(product.harga)} per {item.satuan}.</p>
                          <button type="button" className="mt-2 font-semibold underline" onClick={() => updatePrice(product)}>Setujui harga baru</button>
                        </div>}
                      </div>
                    </article>
                  );
                })}
              </div>
              <Link href="/produk" className="mt-5 inline-block text-sm font-semibold text-[#17604f] hover:underline">← Lanjut belanja</Link>
            </div>
            <aside className="rounded-2xl border border-[#dce6e1] bg-white p-5">
              <h2 className="text-lg font-semibold">Ringkasan Pesanan</h2>
              <ul className="mt-4 border-t border-[#dce6e1]">
                {items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 border-b border-[#dce6e1] py-4 text-xs">
                    <div><p>{item.nama}</p><p className="mt-1 text-[#52675f]">{item.qty.toLocaleString("id-ID")} {item.satuan} · {item.keterangan}</p></div>
                    <strong className="shrink-0">{rp(item.harga * item.qty)}</strong>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between gap-3"><span className="text-sm">Total sementara</span><strong className="text-xl text-[#17604f]">{rp(total)}</strong></div>
              <p className="mt-1 text-xs text-[#52675f]">Belum termasuk biaya pengiriman</p>
              {catalogLoading && <p className="mt-5 text-xs text-[#52675f]">Memeriksa katalog backend…</p>}
              {catalogError && <p role="alert" className="mt-5 text-xs text-[#a14848]">{catalogError}</p>}
              {invalidQuantity || overStock || changedPrice ? <p className="mt-5 text-xs text-[#a14848]">Periksa jumlah, stok, dan harga berdasarkan katalog terbaru sebelum melanjutkan.</p> : <Link href="/checkout" className="mt-5 flex justify-center rounded-xl bg-[#17604f] px-4 py-3 text-sm font-bold text-white hover:bg-[#124c3f]">Lanjut ke Checkout →</Link>}
              <p className="mt-3 text-xs leading-5 text-[#52675f]">Pembayaran dan pengiriman dikonfirmasi melalui WhatsApp.</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
