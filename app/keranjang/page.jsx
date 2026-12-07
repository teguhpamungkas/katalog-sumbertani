"use client";

import Link from "next/link";
import { useKeranjang } from "@/components/KeranjangContext";
import Tombol from "@/components/Tombol";
import { formatRupiah } from "@/lib/format";
import { toko } from "@/lib/toko";

export default function HalamanKeranjang() {
  const { items, siap, totalItem, totalHarga, ubahJumlah, hapusItem, kosongkan } =
    useKeranjang();

  if (!siap) {
    return (
      <div className="py-12 text-sm text-teks-lembut">
        Memuat keranjang...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 py-12">
        <h1 className="text-2xl font-extrabold">Keranjang belanja</h1>
        <p className="text-teks-lembut">
          Keranjang belanja masih kosong. Pilih produk dari katalog untuk mulai memesan.
        </p>
        <Tombol href="/">Lihat katalog</Tombol>
      </div>
    );
  }

  const nomor = (toko.nomorWhatsApp || "").replace(/[^0-9]/g, "");
  const daftarBaris = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.nama} (${item.jumlah} x ${formatRupiah(
        item.harga
      )}) = ${formatRupiah(item.harga * item.jumlah)}`
  );
  const pesan = [
    `Halo, saya ingin memesan produk dari ${toko.nama}:`,
    "",
    ...daftarBaris,
    "",
    `Total: ${formatRupiah(totalHarga)}`,
  ].join("\n");
  const urlWhatsApp = `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;

  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Keranjang belanja</h1>
          <p className="mt-1 text-sm text-teks-lembut">
            {totalItem} barang siap dipesan sekaligus lewat WhatsApp.
          </p>
        </div>
        <button
          type="button"
          onClick={kosongkan}
          className="text-sm text-bahaya underline underline-offset-4"
        >
          Kosongkan keranjang
        </button>
      </div>

      <div className="flex flex-col divide-y divide-garis rounded-2xl border border-garis bg-latar">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <img
                src={item.foto_url}
                alt={item.nama}
                className="h-16 w-16 rounded-xl border border-garis bg-permukaan object-cover"
              />
              <div className="flex flex-col gap-1">
                <Link
                  href={`/produk/${item.id}`}
                  className="font-semibold hover:text-utama"
                >
                  {item.nama}
                </Link>
                <p className="text-sm text-teks-lembut">
                  {formatRupiah(item.harga)} / item
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
              <div className="flex items-center rounded-lg border border-garis bg-latar">
                <button
                  type="button"
                  onClick={() => ubahJumlah(item.id, item.jumlah - 1)}
                  aria-label={`Kurangi jumlah ${item.nama}`}
                  className="px-3 py-1.5 text-sm font-bold text-teks hover:bg-permukaan"
                >
                  −
                </button>
                <span className="min-w-8 text-center text-sm font-semibold">
                  {item.jumlah}
                </span>
                <button
                  type="button"
                  onClick={() => ubahJumlah(item.id, item.jumlah + 1)}
                  aria-label={`Tambah jumlah ${item.nama}`}
                  className="px-3 py-1.5 text-sm font-bold text-teks hover:bg-permukaan"
                >
                  +
                </button>
              </div>

              <p className="min-w-24 text-right font-bold text-harga">
                {formatRupiah(item.harga * item.jumlah)}
              </p>

              <Tombol
                type="button"
                varian="bahaya"
                onClick={() => hapusItem(item.id)}
              >
                Hapus
              </Tombol>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-garis bg-permukaan p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-teks-lembut">Total pembayaran ({totalItem} barang)</p>
          <p className="text-2xl font-extrabold text-harga">
            {formatRupiah(totalHarga)}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Tombol href="/" varian="garis">
            Tambah produk lain
          </Tombol>
          <a
            href={urlWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg bg-utama px-5 py-3 text-sm font-semibold text-white hover:bg-utama-gelap"
          >
            Pesan semua via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
