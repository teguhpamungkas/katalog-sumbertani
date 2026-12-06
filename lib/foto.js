/**
 * Menggabungkan foto utama (foto_url) dan foto tambahan (galeri)
 * menjadi satu daftar URL unik.
 */
export function ambilDaftarFoto(produk) {
  if (!produk) return [];

  const hasil = [];
  const tambah = (url) => {
    if (typeof url === "string") {
      const bersih = url.trim();
      if (bersih && !hasil.includes(bersih)) {
        hasil.push(bersih);
      }
    }
  };

  tambah(produk.foto_url);

  if (Array.isArray(produk.galeri)) {
    produk.galeri.forEach(tambah);
  } else if (typeof produk.galeri === "string" && produk.galeri.trim()) {
    try {
      const parsed = JSON.parse(produk.galeri);
      if (Array.isArray(parsed)) parsed.forEach(tambah);
    } catch {
      // Abaikan jika bukan JSON valid
    }
  }

  return hasil;
}
