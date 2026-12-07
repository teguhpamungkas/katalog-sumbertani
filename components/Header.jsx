import Link from "next/link";
import TombolFavoritHeader from "@/components/TombolFavoritHeader";
import TombolKeranjangHeader from "@/components/TombolKeranjangHeader";
import TombolTema from "@/components/TombolTema";
import { toko } from "@/lib/toko";

export default function Header() {
  return (
    <header className="border-b border-garis bg-latar">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="text-lg font-extrabold tracking-tight text-utama">
          {toko.nama}
        </Link>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link href="/tentang" className="px-1 text-sm font-semibold text-teks hover:text-utama">
            Tentang
          </Link>
          <TombolFavoritHeader />
          <TombolKeranjangHeader />
          <TombolTema />
        </div>
      </div>
    </header>
  );
}
