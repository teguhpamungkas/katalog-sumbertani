"use client";

import { ambilInfoHarga, formatRupiah } from "@/lib/format";
import { isProdukHabis } from "@/lib/stok";
import Tombol from "@/components/Tombol";
import { hapusProduk } from "@/app/admin/actions";

export default function TabelProduk({ daftarProduk }) {
  const handleKonfirmasiHapus = (e, nama) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus produk "${nama}"?`)) {
      e.preventDefault();
    }
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-garis">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="bg-permukaan text-teks-lembut">
          <tr>
            <th className="px-4 py-3 font-semibold">Produk</th>
            <th className="px-4 py-3 font-semibold">Kategori</th>
            <th className="px-4 py-3 font-semibold">Harga</th>
            <th className="px-4 py-3 font-semibold">Stok</th>
            <th className="px-4 py-3 font-semibold">
              <span className="sr-only">Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {daftarProduk.map((produk) => {
            const habis = isProdukHabis(produk);
            const { hargaAktif, hargaNormal, adaDiskon } = ambilInfoHarga(produk);
            const badge = produk.badge?.trim();

            return (
              <tr key={produk.id} className="border-t border-garis">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={produk.foto_url}
                      alt=""
                      className="h-10 w-10 rounded-md object-cover bg-permukaan"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{produk.nama}</span>
                      {badge && (
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                            badge === "Terlaris"
                              ? "border border-garis bg-harga-latar text-harga"
                              : "bg-utama text-white"
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-teks-lembut">{produk.kategori}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col">
                    <span>{formatRupiah(hargaAktif)}</span>
                    {adaDiskon && (
                      <span className="text-xs text-teks-lembut line-through">
                        {formatRupiah(hargaNormal)}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {habis ? (
                    <span className="rounded-md bg-bahaya px-2 py-0.5 text-xs font-semibold text-white">
                      Habis
                    </span>
                  ) : typeof produk.stok === "number" ? (
                    <span>{produk.stok}</span>
                  ) : (
                    <span className="text-teks-lembut">Tersedia</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Tombol href={`/admin/produk/${produk.id}/ubah`} varian="garis">
                      Ubah
                    </Tombol>
                    <form
                      action={hapusProduk}
                      onSubmit={(e) => handleKonfirmasiHapus(e, produk.nama)}
                    >
                      <input type="hidden" name="id" value={produk.id} />
                      <Tombol type="submit" varian="bahaya">
                        Hapus
                      </Tombol>
                    </form>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
