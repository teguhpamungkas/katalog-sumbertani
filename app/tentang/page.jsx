import Tombol from "@/components/Tombol";
import { toko } from "@/lib/toko";

export default function HalamanTentang() {
  const nomor = (toko.nomorWhatsApp || "").replace(/[^0-9]/g, "");
  const pesan = `Halo ${toko.nama}, saya ingin bertanya mengenai produk Anda.`;
  const urlWhatsApp = `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;

  return (
    <div className="flex flex-col gap-8 py-8 md:py-12">
      <section className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-utama">Profil toko</p>
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          Tentang {toko.nama}
        </h1>
        <p className="max-w-prose text-lg text-teks-lembut">{toko.tagline}</p>
        <p className="max-w-prose leading-relaxed text-teks-lembut">
          {toko.nama} menyediakan produk pilihan yang dapat dilihat langsung melalui katalog online ini. Pengunjung dapat memilih produk, mengecek ketersediaan stok, dan memesan dengan mudah melalui WhatsApp.
        </p>
      </section>

      <section
        aria-labelledby="judul-kontak"
        className="grid gap-4 sm:grid-cols-3"
      >
        <h2 id="judul-kontak" className="sr-only">
          Informasi alamat, jam buka, dan kontak
        </h2>

        <div className="rounded-2xl border border-garis bg-permukaan p-5">
          <p className="text-xs font-semibold text-teks-lembut">Alamat toko</p>
          <p className="mt-2 font-semibold leading-relaxed text-teks">
            {toko.alamat}
          </p>
        </div>

        <div className="rounded-2xl border border-garis bg-permukaan p-5">
          <p className="text-xs font-semibold text-teks-lembut">Jam buka</p>
          <p className="mt-2 font-semibold leading-relaxed text-teks">
            {toko.jamBuka}
          </p>
        </div>

        <div className="rounded-2xl border border-garis bg-permukaan p-5">
          <p className="text-xs font-semibold text-teks-lembut">Kontak WhatsApp</p>
          <p className="mt-2 font-semibold text-teks">+{nomor}</p>
          <p className="mt-1 text-xs text-teks-lembut">
            Tersedia untuk tanya produk dan pemesanan langsung.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <a
          href={urlWhatsApp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-lg bg-utama px-5 py-3 text-sm font-semibold text-white hover:bg-utama-gelap"
        >
          Hubungi via WhatsApp
        </a>
        <Tombol href="/" varian="garis">
          Lihat katalog produk
        </Tombol>
      </div>
    </div>
  );
}
