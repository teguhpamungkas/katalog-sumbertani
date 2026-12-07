"use client";

import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "katalog_favorit_v1";

const FavoritContext = createContext(null);

export function FavoritProvider({ children }) {
  const [favorit, setFavorit] = useState([]);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    try {
      const tersimpan = localStorage.getItem(STORAGE_KEY);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (Array.isArray(parsed)) {
          setFavorit(parsed);
        }
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia atau rusak
    }
    setSiap(true);

    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        try {
          const parsed = e.newValue ? JSON.parse(e.newValue) : [];
          if (Array.isArray(parsed)) setFavorit(parsed);
        } catch {
          // Abaikan error parsing
        }
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!siap) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorit));
    } catch {
      // Abaikan jika penyimpanan penuh/diblokir
    }
  }, [favorit, siap]);

  function isFavorit(id) {
    return favorit.some((item) => item.id === id);
  }

  function toggleFavorit(produk) {
    if (!produk?.id) return;

    setFavorit((prev) => {
      const sudahAda = prev.some((item) => item.id === produk.id);
      if (sudahAda) {
        return prev.filter((item) => item.id !== produk.id);
      }

      return [
        ...prev,
        {
          id: produk.id,
          nama: produk.nama,
          harga: produk.harga,
          harga_diskon: produk.harga_diskon ?? null,
          badge: produk.badge ?? null,
          stok: produk.stok ?? null,
          foto_url: produk.foto_url,
          kategori: produk.kategori,
        },
      ];
    });
  }

  return (
    <FavoritContext.Provider
      value={{
        favorit,
        siap,
        totalFavorit: favorit.length,
        isFavorit,
        toggleFavorit,
      }}
    >
      {children}
    </FavoritContext.Provider>
  );
}

export function useFavorit() {
  const ctx = useContext(FavoritContext);
  if (!ctx) {
    throw new Error("useFavorit harus dipakai di dalam FavoritProvider");
  }
  return ctx;
}
