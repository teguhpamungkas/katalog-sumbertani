import { toko } from "@/lib/toko";
import { ambilInfoHarga, formatRupiah } from "@/lib/format";
import { isProdukHabis } from "@/lib/stok";

export default function TombolWhatsApp({ produk }) {
  if (isProdukHabis(produk)) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-lg border border-garis bg-permukaan px-5 py-3 font-semibold text-teks-lembut sm:w-auto"
      >
        Stok habis
      </button>
    );
  }

  const { hargaAktif } = ambilInfoHarga(produk);
  const nomor = (toko.nomorWhatsApp || "").replace(/[^0-9]/g, "");
  const pesan = `Halo, saya ingin memesan ${produk.nama} seharga ${formatRupiah(hargaAktif)}`;
  const url = `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full items-center justify-center rounded-lg bg-utama px-5 py-3 font-semibold text-white hover:bg-utama-gelap sm:w-auto"
    >
      Pesan via WhatsApp
    </a>
  );
}
