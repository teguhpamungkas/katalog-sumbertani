import Link from "next/link";
import { ambilInfoHarga, formatRupiah } from "@/lib/format";
import { isProdukHabis } from "@/lib/stok";

export default function KartuProduk({ produk }) {
  const habis = isProdukHabis(produk);
  const { hargaAktif, hargaNormal, adaDiskon } = ambilInfoHarga(produk);
  const badge = produk.badge?.trim();

  return (
    <Link
      href={`/produk/${produk.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-garis bg-latar"
    >
      <div className="relative">
        <img
          src={produk.foto_url}
          alt={produk.nama}
          className={`aspect-square w-full bg-permukaan object-cover ${
            habis ? "opacity-65" : ""
          }`}
        />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          {habis && (
            <span className="rounded-md bg-bahaya px-2 py-0.5 text-xs font-semibold text-white">
              Habis
            </span>
          )}
          {badge && (
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                badge === "Terlaris"
                  ? "bg-harga text-white"
                  : "bg-utama text-white"
              }`}
            >
              {badge}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-xs text-teks-lembut">{produk.kategori}</p>
        <h3 className="font-semibold leading-snug group-hover:text-utama">{produk.nama}</h3>
        <div className="mt-auto flex flex-wrap items-baseline gap-2">
          <p className="rounded-md bg-harga-latar px-2 py-0.5 text-sm font-bold text-harga">
            {formatRupiah(hargaAktif)}
          </p>
          {adaDiskon && (
            <p className="text-xs text-teks-lembut line-through">
              {formatRupiah(hargaNormal)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
