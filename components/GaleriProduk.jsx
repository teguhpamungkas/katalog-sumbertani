"use client";

import { useState } from "react";

export default function GaleriProduk({ daftarFoto = [], nama = "" }) {
  const [indeksAktif, setIndeksAktif] = useState(0);

  if (daftarFoto.length === 0) {
    return (
      <div
        aria-label={nama}
        className="aspect-square w-full rounded-2xl border border-garis bg-permukaan"
      />
    );
  }

  const indeksAman = indeksAktif < daftarFoto.length ? indeksAktif : 0;
  const fotoAktif = daftarFoto[indeksAman];

  if (daftarFoto.length === 1) {
    return (
      <img
        src={fotoAktif}
        alt={nama}
        className="aspect-square w-full rounded-2xl border border-garis bg-permukaan object-cover"
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <img
        src={fotoAktif}
        alt={`${nama} - foto ${indeksAman + 1}`}
        className="aspect-square w-full rounded-2xl border border-garis bg-permukaan object-cover"
      />
      <div className="flex flex-wrap gap-2" aria-label="Pilih foto produk">
        {daftarFoto.map((url, idx) => {
          const aktif = idx === indeksAman;
          return (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setIndeksAktif(idx)}
              aria-label={`Lihat foto ${idx + 1}`}
              aria-pressed={aktif}
              className={`h-16 w-16 overflow-hidden rounded-xl border-2 bg-permukaan transition-colors ${
                aktif ? "border-utama" : "border-garis hover:border-utama"
              }`}
            >
              <img
                src={url}
                alt={`${nama} foto kecil ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
