"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSessionClient } from "@/lib/supabase/auth";
import { createServerClient } from "@/lib/supabase/server";
import { generateDeskripsiProduk } from "@/lib/gemini";

export async function login(prevStateOrFormData, formDataArg) {
  const formData =
    formDataArg instanceof FormData ? formDataArg : prevStateOrFormData;

  const email = formData?.get("email")?.toString().trim();
  const password = formData?.get("password")?.toString();

  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  let supabase;
  try {
    supabase = await createSessionClient();
  } catch (err) {
    return { error: err.message || "Gagal membuat koneksi sesi admin." };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    let pesan = error.message;
    if (
      pesan === "Invalid login credentials" ||
      pesan.toLowerCase().includes("invalid login")
    ) {
      pesan = "Email atau password salah.";
    }
    return { error: pesan };
  }

  redirect("/admin");
}

export async function keluar() {
  try {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  } catch {
    // Abaikan error jika sesi sudah tidak ada
  }

  redirect("/admin/login");
}

export const logout = keluar;

export async function gantiPassword(prevStateOrFormData, formDataArg) {
  const formData =
    formDataArg instanceof FormData ? formDataArg : prevStateOrFormData;

  const passwordBaru = formData?.get("password_baru")?.toString() || "";
  const konfirmasiPassword =
    formData?.get("konfirmasi_password")?.toString() || "";

  if (!passwordBaru || !konfirmasiPassword) {
    return { error: "Semua kolom password wajib diisi." };
  }

  if (passwordBaru.length < 8) {
    return { error: "Password baru minimal 8 karakter." };
  }

  if (passwordBaru !== konfirmasiPassword) {
    return { error: "Konfirmasi password tidak sama dengan password baru." };
  }

  let supabase;
  try {
    supabase = await createSessionClient();
  } catch (err) {
    return { error: err.message || "Gagal membuat koneksi sesi admin." };
  }

  // Periksa apakah admin sedang login (aturan keamanan)
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Sesi admin telah berakhir. Silakan login kembali." };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: passwordBaru,
  });

  if (updateError) {
    return {
      error: updateError.message || "Gagal mengganti password.",
    };
  }

  return {
    success: true,
    message: "Password berhasil diganti.",
  };
}

export const changePassword = gantiPassword;

/**
 * Mengunggah file foto produk ke Supabase Storage (bucket "produk") dari sisi server.
 */
async function uploadFotoProduk(file) {
  // 1. Validasi tipe file
  if (!file.type || !file.type.startsWith("image/")) {
    throw new Error(
      "File yang diunggah harus berupa gambar (JPG, PNG, WEBP, atau SVG)."
    );
  }

  // 2. Validasi ukuran file (maksimal 5 MB)
  const MAX_SIZE = 5 * 1024 * 1024;
  if (file.size > MAX_SIZE) {
    throw new Error("Ukuran file foto maksimal 5 MB.");
  }

  const supabaseAdmin = createServerClient();
  const bucketName = "produk";

  // Pastikan bucket "produk" ada dan publik
  try {
    const { data: buckets } = await supabaseAdmin.storage.listBuckets();
    const bucketExists = buckets?.some((b) => b.name === bucketName);
    if (!bucketExists) {
      await supabaseAdmin.storage.createBucket(bucketName, {
        public: true,
      });
    }
  } catch {
    // Abaikan jika pengecekan bucket gagal (akan dicoba upload langsung)
  }

  // Buat nama file unik
  const originalExt = file.name.split(".").pop()?.toLowerCase();
  const ekstensi = originalExt || "jpg";
  const namaFile = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ekstensi}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { error: uploadError } = await supabaseAdmin.storage
    .from(bucketName)
    .upload(namaFile, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Gagal mengunggah foto ke storage: ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabaseAdmin.storage
    .from(bucketName)
    .getPublicUrl(namaFile);

  return publicUrlData.publicUrl;
}

/**
 * Mengunggah satu atau beberapa file foto dari form produk dan menggabungkannya
 * dengan foto lama yang dipertahankan.
 */
async function prosesFotoForm(formData) {
  const fotoLama = formData
    .getAll("foto_lama")
    .map((v) => v?.toString().trim())
    .filter(Boolean);

  const fotoUrlLamaTunggal = formData.get("foto_url_lama")?.toString().trim();
  if (fotoLama.length === 0 && fotoUrlLamaTunggal) {
    fotoLama.push(fotoUrlLamaTunggal);
  }

  const fileBaru = formData
    .getAll("foto")
    .filter((f) => f && typeof f === "object" && f.size > 0 && f.name);

  const fotoBaruUrls = [];
  for (const file of fileBaru) {
    const url = await uploadFotoProduk(file);
    fotoBaruUrls.push(url);
  }

  const semuaFoto = [];
  for (const url of [...fotoLama, ...fotoBaruUrls]) {
    if (url && !semuaFoto.includes(url)) {
      semuaFoto.push(url);
    }
  }

  return {
    fotoUrl: semuaFoto[0] || null,
    galeri: semuaFoto.slice(1),
  };
}

function bacaInputProduk(formData) {
  const nama = formData?.get("nama")?.toString().trim();
  const hargaRaw = formData?.get("harga")?.toString().trim();
  const hargaDiskonRaw = formData?.get("harga_diskon")?.toString().trim();
  const badge = formData?.get("badge")?.toString().trim() || null;
  const stokRaw = formData?.get("stok")?.toString().trim();
  const kategori = formData?.get("kategori")?.toString().trim() || null;
  const deskripsi = formData?.get("deskripsi")?.toString().trim() || null;

  if (!nama) {
    return { error: "Nama produk wajib diisi." };
  }

  const harga = parseInt(hargaRaw, 10);
  if (isNaN(harga) || harga < 0) {
    return { error: "Harga produk harus berupa angka positif." };
  }

  let hargaDiskon = null;
  if (hargaDiskonRaw !== undefined && hargaDiskonRaw !== "") {
    hargaDiskon = parseInt(hargaDiskonRaw, 10);
    if (isNaN(hargaDiskon) || hargaDiskon < 0) {
      return { error: "Harga diskon harus berupa angka 0 atau lebih." };
    }
    if (hargaDiskon >= harga) {
      return { error: "Harga diskon harus lebih kecil dari harga normal." };
    }
  }

  const stok = stokRaw === undefined || stokRaw === "" ? 1 : parseInt(stokRaw, 10);
  if (isNaN(stok) || stok < 0) {
    return { error: "Stok produk harus berupa angka 0 atau lebih." };
  }

  return {
    data: { nama, harga, kategori, deskripsi },
    opsional: {
      stok,
      harga_diskon: hargaDiskon,
      badge,
    },
  };
}

const KOLOM_OPSIONAL = [
  {
    nama: "galeri",
    aktif: (nilai) => Array.isArray(nilai) && nilai.length > 0,
    sql: "alter table public.produk add column if not exists galeri jsonb not null default '[]'::jsonb;",
  },
  {
    nama: "stok",
    aktif: (nilai) => nilai === 0,
    sql: "alter table public.produk add column if not exists stok integer not null default 1 check (stok >= 0);",
  },
  {
    nama: "harga_diskon",
    aktif: (nilai) => nilai !== null && nilai !== undefined,
    sql: "alter table public.produk add column if not exists harga_diskon integer check (harga_diskon >= 0);",
  },
  {
    nama: "badge",
    aktif: (nilai) => Boolean(nilai),
    sql: "alter table public.produk add column if not exists badge text;",
  },
];

/**
 * Menyimpan produk baru atau pembaruan produk ke tabel "produk".
 * Menangani kasus jika kolom opsional belum ditambahkan di Supabase.
 */
async function simpanKeTabelProduk(supabase, { id, payload, opsional }) {
  const dataSimpan = { ...payload, ...opsional };

  for (let attempt = 0; attempt <= KOLOM_OPSIONAL.length; attempt++) {
    const query = id
      ? supabase.from("produk").update(dataSimpan).eq("id", id)
      : supabase.from("produk").insert(dataSimpan);

    const { error } = await query;
    if (!error) return null;

    const msg = error.message || "";
    const missingColError =
      msg.includes("column") || msg.includes("schema cache");

    if (missingColError) {
      const kolomHilang = KOLOM_OPSIONAL.find(
        (col) => col.nama in dataSimpan && msg.includes(col.nama)
      );

      if (kolomHilang) {
        if (kolomHilang.aktif(dataSimpan[kolomHilang.nama])) {
          return (
            `Kolom '${kolomHilang.nama}' belum ada di tabel produk Supabase. ` +
            `Jalankan di Supabase SQL Editor: ${kolomHilang.sql}`
          );
        }
        delete dataSimpan[kolomHilang.nama];
        continue;
      }
    }

    return msg || "Gagal menyimpan produk ke database.";
  }

  return "Gagal menyimpan produk ke database.";
}

export async function tambahProduk(prevStateOrFormData, formDataArg) {
  const formData =
    formDataArg instanceof FormData ? formDataArg : prevStateOrFormData;

  const hasilInput = bacaInputProduk(formData);
  if (hasilInput.error) {
    return { error: hasilInput.error };
  }

  let supabase;
  try {
    supabase = await createSessionClient();
  } catch (err) {
    return { error: err.message || "Gagal membuat koneksi sesi admin." };
  }

  // Periksa apakah admin sedang login (aturan keamanan nomor 3)
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Akses ditolak. Anda harus login sebagai admin." };
  }

  let fotoUrl = null;
  let galeri = [];
  try {
    ({ fotoUrl, galeri } = await prosesFotoForm(formData));
  } catch (err) {
    return { error: err.message || "Gagal mengunggah foto produk." };
  }

  const pesanError = await simpanKeTabelProduk(supabase, {
    payload: {
      ...hasilInput.data,
      foto_url: fotoUrl,
    },
    opsional: {
      ...hasilInput.opsional,
      galeri,
    },
  });

  if (pesanError) {
    return { error: pesanError };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin");
}

export async function ubahProduk(prevStateOrFormData, formDataArg) {
  const formData =
    formDataArg instanceof FormData ? formDataArg : prevStateOrFormData;

  const id = formData?.get("id")?.toString();
  if (!id) {
    return { error: "ID produk tidak valid." };
  }

  const hasilInput = bacaInputProduk(formData);
  if (hasilInput.error) {
    return { error: hasilInput.error };
  }

  let supabase;
  try {
    supabase = await createSessionClient();
  } catch (err) {
    return { error: err.message || "Gagal membuat koneksi sesi admin." };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Akses ditolak. Anda harus login sebagai admin." };
  }

  let fotoUrl = null;
  let galeri = [];
  try {
    ({ fotoUrl, galeri } = await prosesFotoForm(formData));
  } catch (err) {
    return { error: err.message || "Gagal mengunggah foto produk." };
  }

  const pesanError = await simpanKeTabelProduk(supabase, {
    id,
    payload: {
      ...hasilInput.data,
      foto_url: fotoUrl,
    },
    opsional: {
      ...hasilInput.opsional,
      galeri,
    },
  });

  if (pesanError) {
    return { error: pesanError };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath(`/produk/${id}`);
  redirect("/admin");
}


export async function hapusProduk(prevStateOrFormData, formDataArg) {
  const formData =
    formDataArg instanceof FormData ? formDataArg : prevStateOrFormData;

  let id;
  if (formData instanceof FormData) {
    id = formData.get("id")?.toString();
  } else if (typeof formData === "string" || typeof formData === "number") {
    id = formData.toString();
  }

  if (!id) {
    return { error: "ID produk tidak valid." };
  }

  let supabase;
  try {
    supabase = await createSessionClient();
  } catch (err) {
    return { error: err.message || "Gagal membuat koneksi sesi admin." };
  }

  // Periksa apakah admin sedang login (aturan keamanan nomor 3)
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Akses ditolak. Anda harus login sebagai admin." };
  }

  const { error: deleteError } = await supabase
    .from("produk")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return {
      error: deleteError.message || "Gagal menghapus produk dari database.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/");
  return { success: true };
}

export async function buatDeskripsiAI({ nama, kategori }) {
  const namaBersih = nama?.toString().trim();
  const kategoriBersih = kategori?.toString().trim() || "";

  if (!namaBersih) {
    return {
      error: "Isi nama produk terlebih dahulu sebelum membuat deskripsi AI.",
    };
  }

  let supabase;
  try {
    supabase = await createSessionClient();
  } catch (err) {
    return { error: err.message || "Gagal membuat koneksi sesi admin." };
  }

  // Periksa apakah admin sedang login (aturan keamanan nomor 3)
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Akses ditolak. Anda harus login sebagai admin." };
  }

  try {
    const deskripsi = await generateDeskripsiProduk({
      nama: namaBersih,
      kategori: kategoriBersih,
    });
    return { deskripsi };
  } catch (err) {
    return {
      error: err.message || "Gagal membuat deskripsi produk dengan AI.",
    };
  }
}
