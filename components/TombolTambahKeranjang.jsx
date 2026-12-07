"use client";

import { useEffect, useState } from "react";
import { useKeranjang } from "@/components/KeranjangContext";
import { isProdukHabis } from "@/lib/stok";

export default function TombolTambahKeranjang({ produk, ukuran = "normal" }) {
  const { tambahItem, items } = useKeranjang();
  const [baruDitambah, setBaruDitambah] = useState(false);

  const habis = isProdukHabis(produk);
  const jumlahDiKeranjang =
    items.find((item) => item.id === produk.id)?.jumlah || 0;

  useEffect(() => {
    if (!baruDitambah) return;
    const timer = setTimeout(() => setBaruDitambah(false), 1500);
    return () => clearTimeout(timer);
  }, [baruDitambah]);

  if (habis) {
    return null;
  }

  function handleTambah() {
    tambahItem(produk, 1);
    setBaruDitambah(true);
  }

  const kelasUkuran =
    ukuran === "kecil"
      ? "w-full px-3 py-2 text-xs"
      : "w-full px-5 py-3 text-base sm:w-auto";

  return (
    <button
      type="button"
      onClick={handleTambah}
      className={`inline-flex items-center justify-center rounded-lg border border-garis bg-latar font-semibold text-teks transition-colors hover:border-utama hover:text-utama ${kelasUkuran}`}
    >
      {baruDitambah
        ? "Ditambahkan ✓"
        : jumlahDiKeranjang > 0
          ? `Tambah ke keranjang (${jumlahDiKeranjang})`
          : "Tambah ke keranjang"}
    </button>
  );
}
