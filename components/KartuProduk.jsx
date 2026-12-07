import Link from "next/link";
import TombolFavorit from "@/components/TombolFavorit";
import TombolTambahKeranjang from "@/components/TombolTambahKeranjang";
import { ambilInfoHarga, formatRupiah } from "@/lib/format";
import { isProdukHabis } from "@/lib/stok";

export default function KartuProduk({ produk }) {
  const habis = isProdukHabis(produk);
  const { hargaAktif, hargaNormal, adaDiskon } = ambilInfoHarga(produk);
  const badge = produk.badge?.trim();

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-garis bg-latar">
      <div className="relative">
        <Link href={`/produk/${produk.id}`} className="block">
          <img
            src={produk.foto_url}
            alt={produk.nama}
            className={`aspect-square w-full bg-permukaan object-cover ${
              habis ? "opacity-65" : ""
            }`}
          />
        </Link>
        <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-1">
          {habis && (
            <span className="rounded-md bg-bahaya px-2 py-0.5 text-xs font-semibold text-white">
              Habis
            </span>
          )}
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
        <TombolFavorit
          produk={produk}
          varian="ikon"
          className="absolute right-2 top-2 z-10"
        />
      </div>
      <Link href={`/produk/${produk.id}`} className="flex flex-1 flex-col gap-2 p-3">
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
      </Link>
      {!habis && (
        <div className="px-3 pb-3">
          <TombolTambahKeranjang produk={produk} ukuran="kecil" />
        </div>
      )}
    </div>
  );
}
