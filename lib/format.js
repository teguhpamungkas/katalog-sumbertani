export function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);
}

/**
 * Menghitung harga aktif dan status diskon produk.
 */
export function ambilInfoHarga(produk) {
  const hargaNormal = Number(produk?.harga ?? 0);
  const diskonRaw = produk?.harga_diskon;
  const hargaDiskon =
    diskonRaw !== null && diskonRaw !== undefined && diskonRaw !== ""
      ? Number(diskonRaw)
      : null;

  const adaDiskon =
    hargaDiskon !== null &&
    Number.isFinite(hargaDiskon) &&
    hargaDiskon >= 0 &&
    hargaDiskon < hargaNormal;

  return {
    hargaAktif: adaDiskon ? hargaDiskon : hargaNormal,
    hargaNormal,
    adaDiskon,
  };
}
