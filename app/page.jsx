import Link from "next/link";
import KartuProduk from "@/components/KartuProduk";
import { toko } from "@/lib/toko";
import { createServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const PER_HALAMAN = 12;

const PILIHAN_URUTAN = {
  terbaru: { label: "Terbaru", kolom: "created_at", ascending: false },
  termurah: { label: "Termurah", kolom: "harga", ascending: true },
  termahal: { label: "Termahal", kolom: "harga", ascending: false },
};

function buatUrlKatalog({ cari, kategori, urut, halaman }) {
  const params = new URLSearchParams();
  if (cari) params.set("cari", cari);
  if (kategori) params.set("kategori", kategori);
  if (urut) params.set("urut", urut);
  if (halaman && halaman > 1) params.set("halaman", String(halaman));
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

function buatDaftarHalaman(halamanAktif, totalHalaman) {
  if (totalHalaman <= 7) {
    return Array.from({ length: totalHalaman }, (_, i) => i + 1);
  }

  const hasil = [1];
  const awal = Math.max(2, halamanAktif - 1);
  const akhir = Math.min(totalHalaman - 1, halamanAktif + 1);

  if (awal > 2) hasil.push("...");
  for (let i = awal; i <= akhir; i++) {
    hasil.push(i);
  }
  if (akhir < totalHalaman - 1) hasil.push("...");
  hasil.push(totalHalaman);

  return hasil;
}

export default async function HalamanKatalog({ searchParams }) {
  const sp = (await searchParams) || {};
  const cari = sp.cari ? String(sp.cari).trim() : "";
  const kategoriDipilih = sp.kategori ? String(sp.kategori).trim() : "";
  const urutRaw = sp.urut ? String(sp.urut).trim() : "";
  const urutDipilih = PILIHAN_URUTAN[urutRaw] ? urutRaw : "";
  const halamanRaw = Number.parseInt(sp.halaman, 10);
  const halaman = Number.isFinite(halamanRaw) && halamanRaw > 0 ? halamanRaw : 1;
  const adaFilter = Boolean(cari || kategoriDipilih || urutDipilih);

  let daftarProduk = [];
  let daftarKategori = [];
  let totalProduk = 0;
  let pesanError = null;

  try {
    const supabase = createServerClient();

    let query = supabase.from("produk").select("*", { count: "exact" });

    if (cari) {
      query = query.ilike("nama", `%${cari}%`);
    }

    if (kategoriDipilih) {
      query = query.eq("kategori", kategoriDipilih);
    }

    if (urutDipilih) {
      const opsi = PILIHAN_URUTAN[urutDipilih];
      query = query
        .order(opsi.kolom, { ascending: opsi.ascending })
        .order("id", { ascending: urutDipilih === "terbaru" ? false : true });
    } else {
      query = query.order("id", { ascending: true });
    }

    const awal = (halaman - 1) * PER_HALAMAN;
    const akhir = awal + PER_HALAMAN - 1;
    query = query.range(awal, akhir);

    const [hasilProduk, hasilKategori] = await Promise.all([
      query,
      supabase.from("produk").select("kategori"),
    ]);

    if (hasilProduk.error) {
      pesanError = hasilProduk.error.message;
    } else {
      daftarProduk = hasilProduk.data || [];
      totalProduk = hasilProduk.count || 0;
    }

    if (hasilKategori.data) {
      daftarKategori = Array.from(
        new Set(hasilKategori.data.map((p) => p.kategori).filter(Boolean))
      ).sort();
    }
  } catch (err) {
    pesanError = err.message || "Gagal memuat produk dari database.";
  }

  const totalHalaman = Math.max(1, Math.ceil(totalProduk / PER_HALAMAN));
  const nomorHalaman = buatDaftarHalaman(halaman, totalHalaman);

  return (
    <>
      <section className="py-10 sm:py-14">
        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          {toko.nama}
        </h1>
        <p className="mt-3 max-w-xl text-lg text-teks-lembut">{toko.tagline}</p>
        <p className="mt-4 text-sm text-teks-lembut">{toko.jamBuka}</p>
      </section>

      <section aria-labelledby="judul-produk" className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="judul-produk" className="text-xl font-bold">
            Produk kami
          </h2>

          {/* Form Pencarian */}
          <form method="GET" action="/" className="flex items-center gap-2">
            {kategoriDipilih && (
              <input type="hidden" name="kategori" value={kategoriDipilih} />
            )}
            {urutDipilih && (
              <input type="hidden" name="urut" value={urutDipilih} />
            )}
            <input
              type="text"
              name="cari"
              defaultValue={cari}
              placeholder="Cari nama produk..."
              className="w-full rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks placeholder:text-teks-lembut focus:border-utama focus:outline-none sm:w-60"
            />
            <button
              type="submit"
              className="rounded-lg bg-utama px-4 py-2 text-sm font-semibold text-white hover:bg-utama-gelap"
            >
              Cari
            </button>
            {adaFilter && (
              <Link
                href="/"
                className="text-sm text-teks-lembut underline underline-offset-4 hover:text-utama"
              >
                Reset
              </Link>
            )}
          </form>
        </div>

        {/* Filter Kategori & Urutan */}
        <div className="flex flex-col gap-3">
          {daftarKategori.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-teks-lembut">Kategori:</span>
              <Link
                href={buatUrlKatalog({ cari, kategori: "", urut: urutDipilih })}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  !kategoriDipilih
                    ? "bg-utama text-white"
                    : "border border-garis bg-latar text-teks hover:border-utama hover:text-utama"
                }`}
              >
                Semua
              </Link>
              {daftarKategori.map((kat) => {
                const isAktif = kategoriDipilih === kat;
                const href = buatUrlKatalog({
                  cari,
                  kategori: isAktif ? "" : kat,
                  urut: urutDipilih,
                });

                return (
                  <Link
                    key={kat}
                    href={href}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isAktif
                        ? "bg-utama text-white"
                        : "border border-garis bg-latar text-teks hover:border-utama hover:text-utama"
                    }`}
                  >
                    {kat}
                  </Link>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-teks-lembut">Urutkan:</span>
            {Object.entries(PILIHAN_URUTAN).map(([kunci, { label }]) => {
              const isAktif = urutDipilih === kunci;
              const href = buatUrlKatalog({
                cari,
                kategori: kategoriDipilih,
                urut: isAktif ? "" : kunci,
              });

              return (
                <Link
                  key={kunci}
                  href={href}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isAktif
                      ? "bg-utama text-white"
                      : "border border-garis bg-latar text-teks hover:border-utama hover:text-utama"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </div>

        {pesanError ? (
          <div className="rounded-lg border border-garis bg-permukaan p-4 text-bahaya">
            <p className="font-semibold">Gagal memuat daftar produk</p>
            <p className="mt-1 text-sm text-teks-lembut">{pesanError}</p>
          </div>
        ) : daftarProduk.length === 0 ? (
          <div className="py-10 text-center text-teks-lembut">
            {halaman > 1 && totalProduk > 0 ? (
              <div className="flex flex-col items-center gap-2">
                <p>Halaman tidak memiliki produk.</p>
                <Link
                  href={buatUrlKatalog({
                    cari,
                    kategori: kategoriDipilih,
                    urut: urutDipilih,
                    halaman: 1,
                  })}
                  className="text-sm font-semibold text-utama underline underline-offset-4"
                >
                  Kembali ke halaman pertama
                </Link>
              </div>
            ) : cari || kategoriDipilih ? (
              <div className="flex flex-col items-center gap-2">
                <p>Tidak ada produk yang sesuai dengan pencarian atau filter kategori.</p>
                <Link
                  href="/"
                  className="text-sm font-semibold text-utama underline underline-offset-4"
                >
                  Lihat semua produk
                </Link>
              </div>
            ) : (
              <p>Belum ada produk</p>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {daftarProduk.map((produk) => (
                <KartuProduk key={produk.id} produk={produk} />
              ))}
            </div>

            {totalHalaman > 1 && (
              <nav
                aria-label="Navigasi halaman produk"
                className="flex flex-wrap items-center justify-between gap-3 border-t border-garis pt-4 text-sm"
              >
                <p className="text-teks-lembut">
                  Halaman {halaman} dari {totalHalaman} ({totalProduk} produk)
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  {halaman > 1 ? (
                    <Link
                      href={buatUrlKatalog({
                        cari,
                        kategori: kategoriDipilih,
                        urut: urutDipilih,
                        halaman: halaman - 1,
                      })}
                      className="rounded-lg border border-garis bg-latar px-3 py-1.5 font-semibold text-teks hover:border-utama hover:text-utama"
                    >
                      Sebelumnya
                    </Link>
                  ) : (
                    <span className="rounded-lg border border-garis bg-permukaan px-3 py-1.5 font-semibold text-teks-lembut">
                      Sebelumnya
                    </span>
                  )}

                  {nomorHalaman.map((item, idx) =>
                    item === "..." ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-2 text-teks-lembut"
                      >
                        ...
                      </span>
                    ) : (
                      <Link
                        key={item}
                        href={buatUrlKatalog({
                          cari,
                          kategori: kategoriDipilih,
                          urut: urutDipilih,
                          halaman: item,
                        })}
                        aria-current={item === halaman ? "page" : undefined}
                        className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                          item === halaman
                            ? "bg-utama text-white"
                            : "border border-garis bg-latar text-teks hover:border-utama hover:text-utama"
                        }`}
                      >
                        {item}
                      </Link>
                    )
                  )}

                  {halaman < totalHalaman ? (
                    <Link
                      href={buatUrlKatalog({
                        cari,
                        kategori: kategoriDipilih,
                        urut: urutDipilih,
                        halaman: halaman + 1,
                      })}
                      className="rounded-lg border border-garis bg-latar px-3 py-1.5 font-semibold text-teks hover:border-utama hover:text-utama"
                    >
                      Berikutnya
                    </Link>
                  ) : (
                    <span className="rounded-lg border border-garis bg-permukaan px-3 py-1.5 font-semibold text-teks-lembut">
                      Berikutnya
                    </span>
                  )}
                </div>
              </nav>
            )}
          </>
        )}
      </section>
    </>
  );
}
