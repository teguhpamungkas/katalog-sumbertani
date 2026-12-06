"use client";

import { useActionState, useState, useTransition } from "react";
import Input from "@/components/Input";
import Tombol from "@/components/Tombol";
import { buatDeskripsiAI } from "@/app/admin/actions";
import { ambilDaftarFoto } from "@/lib/foto";

// Dipakai untuk tambah produk (US-08) dan ubah produk (US-09).
// Nama field sama dengan kolom tabel "produk".
export default function FormProduk({ produk = {}, labelTombol, action }) {
  const [state, formAction, isPending] = useActionState(
    action || (() => {}),
    null
  );

  const [nama, setNama] = useState(produk.nama || "");
  const [harga, setHarga] = useState(
    produk.harga !== undefined && produk.harga !== null ? String(produk.harga) : ""
  );
  const [hargaDiskon, setHargaDiskon] = useState(
    produk.harga_diskon !== undefined && produk.harga_diskon !== null
      ? String(produk.harga_diskon)
      : ""
  );
  const [badge, setBadge] = useState(produk.badge || "");
  const [stok, setStok] = useState(
    produk.stok !== undefined && produk.stok !== null ? String(produk.stok) : "1"
  );
  const [kategori, setKategori] = useState(produk.kategori || "");
  const [fotoTersimpan, setFotoTersimpan] = useState(() =>
    ambilDaftarFoto(produk)
  );
  const [deskripsi, setDeskripsi] = useState(produk.deskripsi || "");
  const [aiError, setAiError] = useState("");
  const [isGenerating, startGenerate] = useTransition();

  function handleBuatDeskripsiAI() {
    setAiError("");
    if (!nama.trim()) {
      setAiError("Isi nama produk terlebih dahulu sebelum membuat deskripsi AI.");
      return;
    }

    startGenerate(async () => {
      const hasil = await buatDeskripsiAI({ nama, kategori });
      if (hasil?.error) {
        setAiError(hasil.error);
      } else if (hasil?.deskripsi) {
        setDeskripsi(hasil.deskripsi);
      }
    });
  }

  function handleHapusFotoLama(indexHapus) {
    setFotoTersimpan((prev) => prev.filter((_, idx) => idx !== indexHapus));
  }

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-4">
      {state?.error && (
        <p className="rounded-lg border border-garis bg-permukaan p-3 text-sm text-bahaya">
          {state.error}
        </p>
      )}

      {produk?.id && <input type="hidden" name="id" value={produk.id} />}

      <Input
        label="Nama produk"
        name="nama"
        value={nama}
        onChange={(e) => setNama(e.target.value)}
        required
      />

      <Input
        label="Harga normal (Rp)"
        name="harga"
        type="number"
        min="0"
        value={harga}
        onChange={(e) => setHarga(e.target.value)}
        required
      />

      <div className="flex flex-col gap-1">
        <Input
          label="Harga diskon (Rp, opsional)"
          name="harga_diskon"
          type="number"
          min="0"
          value={hargaDiskon}
          onChange={(e) => setHargaDiskon(e.target.value)}
        />
        <p className="text-xs text-teks-lembut">
          Kosongkan jika tidak sedang promo. Harus lebih kecil dari harga normal.
        </p>
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Label produk (badge)
        <select
          name="badge"
          value={badge}
          onChange={(e) => setBadge(e.target.value)}
          className="w-full rounded-lg border border-garis bg-latar px-3 py-2.5 text-base font-normal text-teks focus:border-utama focus:outline-none"
        >
          <option value="">Tidak ada</option>
          <option value="Baru">Baru</option>
          <option value="Terlaris">Terlaris</option>
        </select>
      </label>

      <div className="flex flex-col gap-1">
        <Input
          label="Stok"
          name="stok"
          type="number"
          min="0"
          value={stok}
          onChange={(e) => setStok(e.target.value)}
          required
        />
        <p className="text-xs text-teks-lembut">Isi 0 jika stok habis.</p>
      </div>

      <Input
        label="Kategori"
        name="kategori"
        value={kategori}
        onChange={(e) => setKategori(e.target.value)}
      />

      <div className="flex flex-col gap-1.5 text-sm font-semibold">
        <label htmlFor="foto">Upload foto produk</label>
        <input
          id="foto"
          name="foto"
          type="file"
          accept="image/*"
          multiple
          className="w-full rounded-lg border border-garis bg-latar px-3 py-2 text-sm text-teks file:mr-3 file:rounded-md file:border-0 file:bg-permukaan file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-teks hover:file:bg-garis focus:border-utama focus:outline-none"
        />
        <p className="text-xs font-normal text-teks-lembut">
          Bisa memilih lebih dari satu gambar (JPG, PNG, WEBP, atau SVG). Maksimal 5 MB per file.
        </p>

        {fotoTersimpan.length > 0 && (
          <div className="mt-2 flex flex-col gap-2">
            <span className="text-xs font-normal text-teks-lembut">
              Foto saat ini ({fotoTersimpan.length} foto):
            </span>
            <div className="flex flex-wrap gap-3">
              {fotoTersimpan.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="flex flex-col items-center gap-1 rounded-lg border border-garis bg-permukaan p-2"
                >
                  <input type="hidden" name="foto_lama" value={url} />
                  <img
                    src={url}
                    alt={`Foto ${idx + 1}`}
                    className="h-16 w-16 rounded-md object-cover"
                  />
                  {idx === 0 && (
                    <span className="text-[11px] font-semibold text-utama">
                      Utama
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleHapusFotoLama(idx)}
                    className="text-xs font-normal text-bahaya underline underline-offset-2"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1.5 text-sm font-semibold">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="deskripsi">Deskripsi</label>
          <Tombol
            type="button"
            varian="garis"
            onClick={handleBuatDeskripsiAI}
            disabled={isGenerating || isPending}
            className="px-3 py-1.5 text-xs"
          >
            {isGenerating ? "Membuat deskripsi..." : "Buat deskripsi dengan AI"}
          </Tombol>
        </div>
        <textarea
          id="deskripsi"
          name="deskripsi"
          rows={4}
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          className="w-full rounded-lg border border-garis bg-latar px-3 py-2.5 text-base font-normal text-teks placeholder:text-teks-lembut focus:border-utama focus:outline-none"
        />
        {aiError && (
          <p className="text-xs font-normal text-bahaya">{aiError}</p>
        )}
      </div>

      <div className="flex gap-3">
        <Tombol type="submit" disabled={isPending}>
          {isPending ? "Menyimpan..." : labelTombol}
        </Tombol>
        <Tombol href="/admin" varian="garis">
          Batal
        </Tombol>
      </div>
    </form>
  );
}
