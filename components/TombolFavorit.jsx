"use client";

import { useFavorit } from "@/components/FavoritContext";

function IkonHati({ aktif }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${aktif ? "fill-bahaya text-bahaya" : "fill-none text-teks-lembut"}`}
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 20.5s-7.5-4.8-9.5-9.2C.9 7.8 3.1 4.5 6.6 4.5c2 0 3.6 1 4.4 2.3.8-1.3 2.4-2.3 4.4-2.3 3.5 0 5.7 3.3 4.1 6.8-2 4.4-9.5 9.2-9.5 9.2z"
      />
    </svg>
  );
}

export default function TombolFavorit({ produk, varian = "tombol", className = "" }) {
  const { isFavorit, toggleFavorit } = useFavorit();
  const aktif = isFavorit(produk?.id);

  if (varian === "ikon") {
    return (
      <button
        type="button"
        onClick={() => toggleFavorit(produk)}
        aria-label={aktif ? `Hapus ${produk?.nama} dari favorit` : `Simpan ${produk?.nama} ke favorit`}
        aria-pressed={aktif}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-garis bg-latar transition-colors hover:border-bahaya ${className}`}
      >
        <IkonHati aktif={aktif} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleFavorit(produk)}
      aria-pressed={aktif}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border px-5 py-3 text-base font-semibold transition-colors sm:w-auto ${
        aktif
          ? "border-bahaya bg-latar text-bahaya"
          : "border-garis bg-latar text-teks hover:border-utama hover:text-utama"
      } ${className}`}
    >
      <IkonHati aktif={aktif} />
      <span>{aktif ? "Tersimpan di favorit" : "Simpan ke favorit"}</span>
    </button>
  );
}
