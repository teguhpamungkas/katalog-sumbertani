"use client";

import KartuProduk from "@/components/KartuProduk";
import Tombol from "@/components/Tombol";
import { useFavorit } from "@/components/FavoritContext";

export default function HalamanFavorit() {
  const { favorit, siap } = useFavorit();

  if (!siap) {
    return (
      <div className="py-12 text-sm text-teks-lembut">
        Memuat produk favorit...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-8">
      <div>
        <h1 className="text-2xl font-extrabold">Produk favorit</h1>
        <p className="mt-1 text-sm text-teks-lembut">
          Daftar produk yang kamu tandai di browser ini.
        </p>
      </div>

      {favorit.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-garis bg-permukaan p-6">
          <p className="text-teks-lembut">
            Belum ada produk favorit. Tekan ikon hati pada produk yang kamu suka untuk menyimpannya di sini.
          </p>
          <Tombol href="/">Lihat katalog</Tombol>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {favorit.map((produk) => (
            <KartuProduk key={produk.id} produk={produk} />
          ))}
        </div>
      )}
    </div>
  );
}
