"use client";

import Link from "next/link";
import { useFavorit } from "@/components/FavoritContext";

export default function TombolFavoritHeader() {
  const { totalFavorit, siap } = useFavorit();

  return (
    <Link
      href="/favorit"
      className="inline-flex items-center gap-1.5 rounded-lg border border-garis bg-latar px-3 py-1.5 text-sm font-semibold text-teks transition-colors hover:border-utama hover:text-utama"
    >
      <span>Favorit</span>
      {siap && totalFavorit > 0 && (
        <span className="rounded-full bg-utama px-2 py-0.5 text-xs font-bold text-white">
          {totalFavorit}
        </span>
      )}
    </Link>
  );
}
