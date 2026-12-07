"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "katalog_tema_v1";

function IkonBulan() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"
      />
    </svg>
  );
}

function IkonMatahari() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path
        strokeLinecap="round"
        d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"
      />
    </svg>
  );
}

export default function TombolTema() {
  const [gelap, setGelap] = useState(false);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    const aktif = document.documentElement.classList.contains("dark");
    setGelap(aktif);
    setSiap(true);
  }, []);

  function handleToggle() {
    const modeBerikutnya = !gelap;
    setGelap(modeBerikutnya);
    document.documentElement.classList.toggle("dark", modeBerikutnya);
    try {
      localStorage.setItem(STORAGE_KEY, modeBerikutnya ? "gelap" : "terang");
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={gelap ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
      aria-pressed={gelap}
      className="inline-flex items-center gap-1.5 rounded-lg border border-garis bg-latar px-3 py-1.5 text-sm font-semibold text-teks transition-colors hover:border-utama hover:text-utama"
    >
      {siap && gelap ? <IkonMatahari /> : <IkonBulan />}
      <span>{siap && gelap ? "Terang" : "Gelap"}</span>
    </button>
  );
}
