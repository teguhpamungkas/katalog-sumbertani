"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { ambilInfoHarga } from "@/lib/format";
import { isProdukHabis } from "@/lib/stok";

const STORAGE_KEY = "katalog_keranjang_v1";

const KeranjangContext = createContext(null);

export function KeranjangProvider({ children }) {
  const [items, setItems] = useState([]);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    try {
      const tersimpan = localStorage.getItem(STORAGE_KEY);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (Array.isArray(parsed)) {
          setItems(parsed);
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
          if (Array.isArray(parsed)) setItems(parsed);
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Abaikan jika penyimpanan penuh/diblokir
    }
  }, [items, siap]);

  function tambahItem(produk, jumlahTambah = 1) {
    if (!produk || isProdukHabis(produk)) return;
    const { hargaAktif } = ambilInfoHarga(produk);

    setItems((prev) => {
      const ada = prev.find((item) => item.id === produk.id);
      if (ada) {
        return prev.map((item) =>
          item.id === produk.id
            ? {
                ...item,
                nama: produk.nama,
                harga: hargaAktif,
                foto_url: produk.foto_url,
                kategori: produk.kategori,
                jumlah: item.jumlah + jumlahTambah,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          id: produk.id,
          nama: produk.nama,
          harga: hargaAktif,
          foto_url: produk.foto_url,
          kategori: produk.kategori,
          jumlah: jumlahTambah,
        },
      ];
    });
  }

  function ubahJumlah(id, jumlahBaru) {
    if (jumlahBaru <= 0) {
      hapusItem(id);
      return;
    }

    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, jumlah: jumlahBaru } : item
      )
    );
  }

  function hapusItem(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function kosongkan() {
    setItems([]);
  }

  const totalItem = items.reduce((sum, item) => sum + item.jumlah, 0);
  const totalHarga = items.reduce(
    (sum, item) => sum + item.harga * item.jumlah,
    0
  );

  return (
    <KeranjangContext.Provider
      value={{
        items,
        siap,
        totalItem,
        totalHarga,
        tambahItem,
        ubahJumlah,
        hapusItem,
        kosongkan,
      }}
    >
      {children}
    </KeranjangContext.Provider>
  );
}

export function useKeranjang() {
  const ctx = useContext(KeranjangContext);
  if (!ctx) {
    throw new Error("useKeranjang harus dipakai di dalam KeranjangProvider");
  }
  return ctx;
}
