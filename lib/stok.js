/**
 * Menentukan apakah stok produk habis berdasarkan kolom "stok" (atau "tersedia").
 */
export function isProdukHabis(produk) {
  if (!produk) return false;
  if (produk.tersedia === false) return true;
  if (typeof produk.stok === "number") {
    return produk.stok <= 0;
  }
  if (typeof produk.stok === "string" && produk.stok.trim() !== "") {
    return Number(produk.stok) <= 0;
  }
  return false;
}
