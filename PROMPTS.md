# Jurnal Prompt

Catat prompt penting selama membangun aplikasi: apa yang kamu minta, hasilnya, dan perbaikan yang dilakukan. Beri tanda **[SENDIRI]** untuk prompt yang kamu tulis sendiri (bukan dari lembar kerja).

## US-01 Katalog dari database

**Prompt:**
Ubah `app/page.jsx` supaya daftar produk diambil dari tabel `produk` di Supabase, di sisi server, memakai `SUPABASE_URL` dan `SUPABASE_SECRET_KEY` dari environment variable. Buat koneksi Supabase untuk server di folder `lib/supabase`. Tampilkan dengan `KartuProduk`, tampilkan error jika gagal, tampilkan "Belum ada produk" jika kosong, dan hapus `CatatanBelumAktif`.

**Hasil:**
Berhasil membuat `lib/supabase/server.js` dan `lib/supabase/index.js`, serta memperbarui `app/page.jsx` untuk mengambil daftar produk dari Supabase di sisi server, menangani kondisi kosong dan error, dan menghapus `CatatanBelumAktif`.

**Perbaikan:**
Saat diuji muncul error *"invalid path specified in request URL"* karena `SUPABASE_URL` di `.env.local` berisi akhiran `/rest/v1/`. Diperbaiki dengan menyesuaikan `SUPABASE_URL` menjadi URL dasar proyek serta menambahkan sanitasi otomatis di `lib/supabase/server.js`.

## US-02 Detail produk

**Prompt:**
Ubah `app/produk/[id]/page.jsx` supaya mengambil satu produk dari tabel `produk` di Supabase berdasarkan `id` di URL, di sisi server, memakai koneksi Supabase di `lib/supabase`. Kalau produk tidak ditemukan, panggil `notFound()`. Jangan ubah tampilannya, hapus `CatatanBelumAktif`, dan biarkan tombol WhatsApp.

**Hasil:**
`app/produk/[id]/page.jsx` berhasil mengambil detail produk berdasarkan `id` dari database Supabase di sisi server, menampilkan halaman tidak ditemukan via `notFound()` jika data tidak ada, serta menghapus `CatatanBelumAktif`.

**Perbaikan:**
Tidak ada kendala tambahan.

## US-03 Pesan via WhatsApp

**Prompt:**
Ubah `components/TombolWhatsApp.jsx` menjadi tautan yang membuka `https://wa.me/` ke nomor di `lib/toko.js`, dengan pesan otomatis berisi nama dan harga produk dalam format rupiah yang di-encode dengan `encodeURIComponent` dan dibuka di tab baru. Pertahankan tampilan tombolnya.

**Hasil:**
`components/TombolWhatsApp.jsx` diubah menjadi tautan `<a>` (`target="_blank"` dan `rel="noopener noreferrer"`) menuju `https://wa.me/<nomor>?text=<pesan>` dengan format rupiah dan nama produk otomatis.

**Perbaikan:**
Membersihkan karakter non-angka dari `toko.nomorWhatsApp` sebelum membentuk link WhatsApp.

## US-04 Login admin

**Prompt:**
Buat login admin memakai Supabase Auth (email dan password) dengan `@supabase/ssr` dan cookie, memakai `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY`. Proses dengan Server Action di `app/admin/actions.js` dan sambungkan ke `app/admin/login/page.jsx`. Aktifkan tombol "Keluar" di `components/NavAdmin.jsx` lalu kembali ke `/admin/login`. Hapus `CatatanBelumAktif`.

**Hasil:**
Berhasil membuat `lib/supabase/auth.js`, Server Action `login` dan `keluar` di `app/admin/actions.js`, menyambungkan form login di `app/admin/login/page.jsx` dengan pesan error yang jelas, serta mengaktifkan tombol keluar di `components/NavAdmin.jsx`.

**Perbaikan:**
Menerjemahkan pesan error *Invalid login credentials* menjadi *"Email atau password salah."* agar lebih jelas bagi admin.

## US-05 Ganti password

**Prompt:**
Buat Server Action ganti password di `app/admin/actions.js` untuk admin yang sedang login memakai Supabase Auth. Validasi di server: password baru minimal 8 karakter dan sama dengan konfirmasi. Tampilkan pesan berhasil atau error yang jelas di `app/admin/password/page.jsx` dan hapus `CatatanBelumAktif`.

**Hasil:**
Menambahkan Server Action `gantiPassword` di `app/admin/actions.js` yang memeriksa sesi login admin dan memperbarui password via `supabase.auth.updateUser()`, serta menyambungkannya ke form di `app/admin/password/page.jsx`.

**Perbaikan:**
Memastikan validasi panjang minimal 8 karakter, kesesuaian konfirmasi password, dan verifikasi sesi user seluruhnya berjalan di server.

## US-06 Proteksi halaman admin

**Prompt:**
Buat file `proxy.js` di root proyek (Next.js 16). Semua rute `/admin` kecuali `/admin/login` wajib login dengan Supabase Auth; kalau belum login, alihkan ke `/admin/login`. Pastikan setiap Server Action yang mengubah data memeriksa login di server. Hapus `CatatanBelumAktif` dari halaman `/admin`.

**Hasil:**
Berhasil membuat `proxy.js` di root proyek dengan `@supabase/ssr` untuk melindungi rute `/admin` (kecuali `/admin/login`), memastikan pengecekan `supabase.auth.getUser()` pada Server Action pengubah data, dan menghapus `CatatanBelumAktif` dari `app/admin/page.jsx`.

**Perbaikan:**
Menyesuaikan ekspor `proxy` beserta `config.matcher` untuk `/admin` dan `/admin/:path*`.

## Debugging dan fitur bonus

### US-07 List produk di halaman admin **[SENDIRI]**

**Prompt:**
Setelah login `/admin`, tampilkan seluruh data produk yang berasal dari tabel `produk` di database Supabase.

**Hasil:**
`app/admin/page.jsx` diperbarui agar mengambil seluruh data dari tabel `produk` di Supabase pada sisi server (dengan koneksi sesi admin dan fallback server client), lalu menampilkannya ke `TabelProduk` beserta penanganan kondisi kosong dan error.

**Perbaikan:**
Mengganti sumber data contoh menjadi query langsung ke database dengan urutan `id`.

### US-08 Tambah produk baru **[SENDIRI]**

**Prompt:**
Tambahkan fitur tambah produk baru melalui halaman admin (nama produk, foto, harga, dan kategori).

**Hasil:**
Menambahkan Server Action `tambahProduk` di `app/admin/actions.js` yang memeriksa login admin di server dan menyimpan data ke tabel `produk`, serta menyambungkannya ke `components/FormProduk.jsx` dan `app/admin/produk/baru/page.jsx`.

**Perbaikan:**
Menghapus `CatatanBelumAktif` di halaman tambah produk dan menambahkan validasi harga positif di server.

### US-29 Upload foto ke Supabase Storage & batas ukuran body **[SENDIRI]**

**Prompt:**
Ganti input link foto menjadi upload foto agar data foto di Supabase ikut berubah, lalu naikkan batasan body exceeded Server Action agar bisa lebih dari 1 MB.

**Hasil:**
Mengubah input foto di `components/FormProduk.jsx` menjadi `<input type="file">`, menambahkan fungsi upload ke bucket `"produk"` Supabase Storage di `app/admin/actions.js` (validasi tipe gambar dan ukuran maksimal 5 MB), serta mengatur `experimental.serverActions.bodySizeLimit: "10mb"` di `next.config.mjs`.

**Perbaikan:**
Menambahkan pengecekan dan pembuatan bucket publik `"produk"` secara otomatis dari server jika belum tersedia.

### US-09 Ubah produk **[SENDIRI]**

**Prompt:**
Aktifkan fitur ubah di daftar produk `/admin` agar mengarah ke perubahan data di database.

**Hasil:**
`app/admin/produk/[id]/ubah/page.jsx` diperbarui untuk mengambil data lama produk dari Supabase dan menyambungkannya ke Server Action `ubahProduk` di `app/admin/actions.js`.

**Perbaikan:**
Mempertahankan foto lama secara otomatis apabila admin tidak mengunggah foto baru saat mengubah data produk.

### US-10 Hapus produk **[SENDIRI]**

**Prompt:**
Aktifkan fitur hapus di daftar produk `/admin` agar produk terhapus dari daftar sekaligus dari database.

**Hasil:**
Menambahkan Server Action `hapusProduk` di `app/admin/actions.js` (dengan verifikasi login admin di server) dan menghubungkan tombol **Hapus** di `components/TabelProduk.jsx` dengan dialog konfirmasi.

**Perbaikan:**
Menambahkan konfirmasi browser sebelum form hapus dikirimkan agar tidak terhapus secara tidak sengaja.

### US-11 Filter kategori dan pencarian **[SENDIRI]**

**Prompt:**
Tambahkan fitur pencarian dan filter kategori.

**Hasil:**
Menambahkan form pencarian nama produk (`.ilike()`) dan tombol filter kategori dinamis (`.eq()`) pada `app/page.jsx` dan `app/admin/page.jsx`, lengkap dengan tombol reset.

**Perbaikan:**
Menjaga parameter `cari` dan `kategori` tetap sinkron saat salah satunya dipakai bersamaan.

### Tombol WhatsApp melayang **[SENDIRI]**

**Prompt:**
Tambahkan tombol melayang yang mengarah ke WhatsApp dengan pesan `"saya ingin bertanya tentang produk dari CV. Sumber Tani"`.

**Hasil:**
Membuat komponen `components/TombolWhatsAppMelayang.jsx` dengan tautan `wa.me` menuju nomor toko di `lib/toko.js` dan pesan yang diminta.

**Perbaikan:**
Komponen sudah dibuat di `components/TombolWhatsAppMelayang.jsx` (perlu dipasang ke `app/page.jsx` atau `app/layout.jsx` jika ingin ditampilkan di halaman).

### US-13 PWA

**Prompt:**
Sebagai pengunjung, saya ingin memasang katalog di layar HP seperti aplikasi. Ikon tersedia di `public/icons`.

**Hasil:**
Membuat `app/manifest.js` (`/manifest.webmanifest`), `public/sw.js`, dan `components/DaftarServiceWorker.jsx`, serta menambahkan metadata `appleWebApp`, `icons`, dan `viewport.themeColor` di `app/layout.jsx`.

**Perbaikan:**
Mengatur service worker agar hanya meng-cache ikon di `/icons/` dan memakai strategi *network-first* pada navigasi publik sambil mengecualikan `/admin` serta request non-GET.

### US-14 Deskripsi produk dibuat AI

**Prompt:**
Sebagai admin, saya ingin membuat deskripsi produk secara otomatis dengan AI (Gemini API) dari nama dan kategori produk. (Dilanjutkan dengan pengaturan `GEMINI_API_KEY` di Vercel dan perbaikan error model tidak tersedia.)

**Hasil:**
Membuat `lib/gemini.js`, Server Action `buatDeskripsiAI` di `app/admin/actions.js` (dengan cek login admin di server), tombol **"Buat deskripsi dengan AI"** di `components/FormProduk.jsx`, dan dokumentasi `GEMINI_API_KEY` di `.env.example`.

**Perbaikan:**
Saat diuji muncul error *"Model gemini-2.0-flash tidak tersedia"*. Diperbaiki di `lib/gemini.js` dengan memperbarui daftar model utama (`gemini-2.5-flash`, `gemini-flash-latest`, `gemini-2.5-flash-lite`) dan menambahkan deteksi model aktif otomatis melalui endpoint `GET /v1beta/models`.

### US-15 Urutkan produk

**Prompt:**
Sebagai pengunjung, saya ingin mengurutkan produk, supaya cepat menemukan yang murah atau yang terbaru.

**Hasil:**
Menambahkan pilihan urutan **Terbaru**, **Termurah**, dan **Termahal** di `app/page.jsx` yang diterapkan langsung pada query Supabase (`.order()`).

**Perbaikan:**
Membuat helper `buatUrlKatalog` agar parameter `urut`, `kategori`, dan `cari` tetap terjaga saat digabungkan.

### US-16 Paginasi katalog

**Prompt:**
Sebagai pengunjung, saya ingin daftar produk tidak terlalu panjang, supaya halaman cepat dibuka.

**Hasil:**
Membatasi daftar produk menjadi 12 produk per halaman (`PER_HALAMAN = 12`) di `app/page.jsx` memakai `.select("*", { count: "exact" })` dan `.range(awal, akhir)` di Supabase, serta menambahkan navigasi **Sebelumnya**, nomor halaman, dan **Berikutnya**.

**Perbaikan:**
Memastikan perubahan filter, pencarian, atau urutan otomatis kembali ke halaman 1, sementara perpindahan halaman tetap mempertahankan filter aktif.

### US-17 Produk terkait di halaman detail

**Prompt:**
Sebagai pengunjung, saya ingin melihat produk lain yang mirip, supaya saya punya pilihan lain.

**Hasil:**
Menambahkan bagian **"Produk terkait"** pada `app/produk/[id]/page.jsx` yang mengambil hingga 3 produk lain dengan kategori sama (`.eq("kategori", produk.kategori).neq("id", produk.id)`) dari Supabase dan menampilkannya dengan `KartuProduk`.

**Perbaikan:**
Memastikan produk yang sedang dibuka tidak ikut tampil di daftar produk terkait.

### US-18 Galeri beberapa foto produk

**Prompt:**
Sebagai pengunjung, saya ingin melihat beberapa foto satu produk, supaya saya tahu bentuk produknya dari berbagai sisi.

**Hasil:**
Membuat `lib/foto.js` (`ambilDaftarFoto`) dan `components/GaleriProduk.jsx`, memperbarui `app/produk/[id]/page.jsx`, mengaktifkan pemilihan banyak file (`multiple`) dan kelola foto di `components/FormProduk.jsx`, serta menyimpan foto tambahan ke kolom `galeri` di `app/admin/actions.js`.

**Perbaikan:**
Menjaga produk yang hanya memiliki 1 foto tetap tampil normal tanpa deretan gambar kecil, serta menambahkan penanganan jika kolom `galeri` belum dibuat di tabel Supabase.

### US-19 Status stok

**Prompt:**
Sebagai pengunjung, saya ingin tahu produk yang habis, supaya saya tidak memesan produk yang tidak ada.

**Hasil:**
Membuat `lib/stok.js` (`isProdukHabis`), menambahkan penanda **"Habis"** pada `components/KartuProduk.jsx` dan `app/produk/[id]/page.jsx`, menonaktifkan tombol WhatsApp pada `components/TombolWhatsApp.jsx` saat stok habis, serta menambahkan kolom dan input **Stok** pada `components/TabelProduk.jsx`, `components/FormProduk.jsx`, dan `app/admin/actions.js`.

**Perbaikan:**
Menambahkan penanganan fallback di `simpanKeTabelProduk` jika kolom `stok` belum ditambahkan di database Supabase.


### US-20 Harga coret dan badge

**Prompt:**
Sebagai pengunjung, saya ingin melihat harga diskon dan label produk, supaya saya tahu mana yang sedang promo atau baru.

**Hasil:**
Menambahkan helper `ambilInfoHarga` di `lib/format.js`, menampilkan harga promo dan harga normal dicoret (`line-through`) serta badge **Baru** / **Terlaris** di `components/KartuProduk.jsx` dan `app/produk/[id]/page.jsx`, menyesuaikan pesan harga di `components/TombolWhatsApp.jsx`, serta menambahkan kolom `harga_diskon` dan pilihan `badge` di `components/FormProduk.jsx`, `components/TabelProduk.jsx`, dan `app/admin/actions.js`.

**Perbaikan:**
Menambahkan validasi di server agar `harga_diskon` harus lebih kecil dari harga normal serta fallback jika kolom `harga_diskon` atau `badge` belum dibuat di tabel Supabase.

### US-21 Keranjang, pesan semua via WhatsApp

**Prompt:**
Sebagai pengunjung, saya ingin memesan beberapa produk sekaligus, supaya tidak perlu mengirim pesan satu per satu.

**Hasil:**
Membuat `components/KeranjangContext.jsx` (penyimpanan `localStorage` agar isi keranjang bertahan saat pindah halaman), `components/TombolTambahKeranjang.jsx` (dipasang di `components/KartuProduk.jsx` dan `app/produk/[id]/page.jsx`), `components/TombolKeranjangHeader.jsx` di `components/Header.jsx`, serta halaman `app/keranjang/page.jsx` untuk mengubah jumlah, menghapus item, melihat total harga, dan mengirim seluruh pesanan sekaligus lewat tombol **"Pesan semua via WhatsApp"** ke nomor di `lib/toko.js`.

**Perbaikan:**
Memisahkan area klik tautan produk dan tombol **"Tambah ke keranjang"** di `KartuProduk`, serta menonaktifkan penambahan ke keranjang jika stok produk habis.

### US-22 Halaman Tentang dan kontak toko

**Prompt:**
Sebagai pengunjung, saya ingin tahu siapa pemilik toko dan cara menghubunginya, supaya saya percaya pada toko ini.

**Hasil:**
Membuat halaman `app/tentang/page.jsx` (`/tentang`) yang menampilkan profil toko, alamat, jam buka, dan kontak WhatsApp dari `lib/toko.js`, serta menautkannya dari `components/Header.jsx` dan `components/Footer.jsx`.

**Perbaikan:**
Menambahkan tombol langsung **"Hubungi via WhatsApp"** dan **"Lihat katalog produk"** di halaman `/tentang`.

### US-23 Bagikan atau salin link produk

**Prompt:**
Sebagai pengunjung, saya ingin membagikan produk ke teman, supaya mereka bisa melihatnya.

**Hasil:**
Membuat `components/TombolBagikan.jsx` dan memasangnya di `app/produk/[id]/page.jsx` menggunakan Web Share API (`navigator.share`) dengan fallback salin clipboard (`navigator.clipboard.writeText`), lengkap dengan umpan balik **"Link tersalin"**.

**Perbaikan:**
Menambahkan fallback `document.execCommand("copy")` jika API clipboard tidak tersedia.

### US-24 Favorit tersimpan di browser

**Prompt:**
Sebagai pengunjung, saya ingin menandai produk favorit, supaya mudah menemukannya lagi.

**Hasil:**
Membuat `components/FavoritContext.jsx` (tersimpan di `localStorage`), `components/TombolFavorit.jsx` (di `components/KartuProduk.jsx` dan `app/produk/[id]/page.jsx`), `components/TombolFavoritHeader.jsx` di `components/Header.jsx`, dan halaman `app/favorit/page.jsx` yang hanya menampilkan produk favorit.

**Perbaikan:**
Menempatkan tombol ikon hati di luar elemen `<Link>` pada kartu produk agar dapat ditekan tanpa berpindah halaman.

### US-25 Mode gelap

**Prompt:**
Sebagai pengunjung, saya ingin memilih tampilan gelap, supaya nyaman dilihat di malam hari.

**Hasil:**
Menambahkan variasi warna mode gelap pada token CSS di `app/globals.css` (`html.dark`), membuat tombol pengubah tema `components/TombolTema.jsx` di `components/Header.jsx` yang tersimpan di `localStorage` (`katalog_tema_v1`), serta menambahkan skrip inisialisasi di `app/layout.jsx`.

**Perbaikan:**
Menyesuaikan kontras warna token (`text-utama`, `bg-bahaya`, `harga`, `harga-latar`, dan badge **Terlaris**) agar seluruh teks tetap terbaca jelas baik di mode terang maupun mode gelap.
