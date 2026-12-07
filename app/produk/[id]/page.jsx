import Link from "next/link";
import { notFound } from "next/navigation";
import GaleriProduk from "@/components/GaleriProduk";
import KartuProduk from "@/components/KartuProduk";
import TombolBagikan from "@/components/TombolBagikan";
import TombolFavorit from "@/components/TombolFavorit";
import TombolTambahKeranjang from "@/components/TombolTambahKeranjang";
import TombolWhatsApp from "@/components/TombolWhatsApp";
import { ambilInfoHarga, formatRupiah } from "@/lib/format";
import { ambilDaftarFoto } from "@/lib/foto";
import { isProdukHabis } from "@/lib/stok";
import { createServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HalamanDetailProduk({ params }) {
  const { id } = await params;
  let produk = null;
  let produkTerkait = [];

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("produk")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      produk = data;

      if (produk.kategori) {
        const { data: terkait } = await supabase
          .from("produk")
          .select("*")
          .eq("kategori", produk.kategori)
          .neq("id", produk.id)
          .order("id", { ascending: true })
          .limit(3);

        produkTerkait = terkait || [];
      }
    }
  } catch (err) {
    // Jika terjadi error saat memuat dari database, produk tetap null
  }

  if (!produk) {
    notFound();
  }

  const daftarFoto = ambilDaftarFoto(produk);
  const habis = isProdukHabis(produk);
  const { hargaAktif, hargaNormal, adaDiskon } = ambilInfoHarga(produk);
  const badge = produk.badge?.trim();

  return (
    <>
      <article className="grid gap-8 py-8 md:grid-cols-2 md:py-12">
        <GaleriProduk daftarFoto={daftarFoto} nama={produk.nama} />
        <div className="flex flex-col gap-4">
          <Link href="/" className="text-sm text-teks-lembut underline underline-offset-4 hover:text-utama">
            Kembali ke katalog
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-teks-lembut">{produk.kategori}</p>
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
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight">{produk.nama}</h1>
          <div className="flex flex-wrap items-baseline gap-3">
            <p className="rounded-md bg-harga-latar px-3 py-1 text-xl font-bold text-harga">
              {formatRupiah(hargaAktif)}
            </p>
            {adaDiskon && (
              <p className="text-base text-teks-lembut line-through">
                {formatRupiah(hargaNormal)}
              </p>
            )}
          </div>
          {!habis && typeof produk.stok === "number" && (
            <p className="text-sm text-teks-lembut">Stok tersedia: {produk.stok}</p>
          )}
          <p className="max-w-prose leading-relaxed text-teks-lembut">{produk.deskripsi}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <TombolWhatsApp produk={produk} />
            <TombolTambahKeranjang produk={produk} />
            <TombolFavorit produk={produk} />
            <TombolBagikan nama={produk.nama} />
          </div>
        </div>
      </article>

      {produkTerkait.length > 0 && (
        <section
          aria-labelledby="judul-terkait"
          className="flex flex-col gap-5 border-t border-garis pt-8"
        >
          <h2 id="judul-terkait" className="text-xl font-bold">
            Produk terkait
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {produkTerkait.map((item) => (
              <KartuProduk key={item.id} produk={item} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
