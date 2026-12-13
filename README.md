# KA Inovasi Digital — Company Profile

**KA Inovasi Digital** adalah software house di Jepara, Jawa Tengah, yang menyediakan jasa pembuatan website, web app, sistem informasi, dan software custom.
*Innovcode* adalah nama website ini, sedangkan nama usahanya **KA Inovasi Digital**.

Website: https://innovcode-xi.vercel.app

Dibangun murni dengan HTML, CSS, dan JavaScript (tanpa framework atau build tool), memakai Bootstrap 5 sebagai grid system dan Font Awesome untuk ikon.

## Struktur Proyek

```
.
├── index.html               # Struktur & konten seluruh halaman
├── manifest.webmanifest     # Konfigurasi PWA (nama, ikon, warna tema)
├── sw.js                    # Service worker (cache & mode offline)
├── styles/
│   └── main.css             # Semua styling kustom (di luar Bootstrap), termasuk dark mode
├── scripts/
│   ├── main.js              # Interaksi & data (portofolio, testimoni, dark mode, PWA, dll)
│   └── i18n.js              # Terjemahan Indonesia / English
└── images/                  # (tidak disertakan) logo, foto hero, ikon PWA, screenshot portofolio
```

## Fitur Utama

- **Hero section** dengan counter statistik yang berjalan saat elemen masuk ke viewport.
- **Navbar responsif** dengan menu mobile (hamburger + overlay) dan **bottom navigation** khusus layar mobile.
- **Dua bahasa (ID / EN)** lewat tombol di navbar. Pilihan bahasa disimpan di `localStorage`.
- **Dark mode** dengan tombol matahari/bulan di navbar.
- **Daftar harga** dengan tiga paket yang sama dengan proposal penawaran: Basic, Profesional, dan Custom.
- **Scroll reveal** memakai `IntersectionObserver`.
- **Section Portofolio** yang di-render otomatis dari array `rawProjects` di `main.js`, lengkap dengan modal detail proyek dan galeri foto.
- **Lightbox foto**: klik foto di modal proyek untuk melihatnya full layar.
- **Testimoni berjalan otomatis (marquee)**, berhenti sementara saat di-hover atau disentuh.
- **FAQ accordion**.
- **Form kontak** terhubung ke Formspree, ditambah **peta lokasi** (Google Maps embed).
- **Widget WhatsApp mengambang**: bubble info hanya muncul saat ikon WhatsApp diklik.
- **PWA**: bisa dipasang ke layar utama (Android/Chrome lewat modal install, iOS lewat petunjuk "Tambah ke Layar Utama") dan tetap bisa dibuka saat offline.

## Paket Harga

Bagian harga disamakan dengan proposal agar website, proposal, dan materi marketing konsisten. Data paket ada langsung di `index.html` (section `#pricing`), dengan gaya di bagian *PRICING* pada `styles/main.css`.

| Paket | Untuk | Mulai dari |
|---|---|---|
| Paket Basic | Landing Page / Web Sederhana | Rp700.000 |
| Paket Profesional | Company Profile + Admin Panel | Rp2.000.000 |
| Paket Custom | Web App / Sistem Informasi | Rp5.000.000 |

Mengubah harga atau fitur:
1. Edit teks di `index.html` (`.price-val` untuk harga, `<li>` di `.price-list` untuk fitur).
2. Jika teksnya berubah, perbarui pasangan terjemahannya di `scripts/i18n.js` (bagian `/* pricing */`) agar versi English ikut berubah.
3. Warna kepala kartu diatur lewat variabel `--pc1` dan `--pc2` di `.pc-basic`, `.pc-pro`, dan `.pc-custom` pada `main.css`.

## Dark Mode

Tombol toggle berada di navbar, di antara menu navigasi dan tombol hamburger.

- **Deteksi otomatis:** saat pertama kali dibuka, situs mengikuti preferensi sistem (`prefers-color-scheme`).
- **Diingat per-pengunjung:** pilihan terang/gelap disimpan di `localStorage` dan dipakai lagi di kunjungan berikutnya.
- **Tanpa "flash" putih:** tema diterapkan lewat inline script kecil di `<head>` `index.html`, sebelum CSS/JS lain dimuat.
- **Implementasi:** seluruh warna di `main.css` memakai CSS variable (`--bg`, `--ink`, `--line`, dll). Saat mode gelap aktif, atribut `data-theme="dark"` ditambahkan ke `<html>` sehingga `:root[data-theme="dark"]` menimpa variable tersebut dengan palet gelap.

## Dua Bahasa (i18n)

Teks asli ditulis dalam bahasa Indonesia di `index.html`. File `scripts/i18n.js` menyimpan pasangan `[Indonesia, English]` dan menukar teks saat tombol ID/EN ditekan.

- Teks baru di `index.html` perlu ditambahkan ke array `PAIRS` agar bisa diterjemahkan. Teksnya harus sama persis dengan yang ada di HTML.
- Terjemahan portofolio ada di objek `P`, dicocokkan lewat `id` proyek. Nama aplikasi tidak diterjemahkan.

## PWA & Cache

- `manifest.webmanifest` mengatur nama, ikon, dan warna tema aplikasi.
- `sw.js` menyimpan app shell saat install. Halaman memakai strategi *network-first*, sedangkan CSS, JS, gambar, dan aset CDN memakai *stale-while-revalidate*. Request Formspree dan Google Maps tidak disentuh.
- **Setelah mengubah file CSS/JS/HTML, naikkan `VERSION` di `sw.js`** (misalnya `v2` menjadi `v3`) supaya pengunjung lama langsung mendapat versi terbaru.
- Service worker hanya berjalan di HTTPS atau `localhost`.

## Cara Menjalankan

Karena tidak ada proses build, buka `index.html` langsung di browser. Untuk menguji PWA dan service worker, jalankan local server:

```bash
# Python
python3 -m http.server 8000

# atau Node
npx serve .
```

Lalu akses `http://localhost:8000`.

## Riwayat Perbaikan (Changelog)

### 1. Testimoni menarik scroll halaman *(kini digantikan, lihat nomor 9)*
**Gejala:** saat carousel testimoni auto-geser, halaman ikut ter-scroll paksa ke section Testimoni.
**Penyebab:** `scrollIntoView({ block: 'nearest' })` ikut menggeser scroll vertikal halaman.
**Perbaikan:** carousel digeser dengan `scrollTo({ left })` pada track testimoni saja.

### 2. Card proyek terlalu mepet ke kiri di mobile
**Penyebab:** wrapper card hanya memakai `col-md-6 col-lg-4` tanpa breakpoint dasar.
**Perbaikan:** wrapper diberi `col-12 col-md-6 col-lg-4`, ditambah media query pengaman `@media (max-width: 767.98px)` di `main.css`.

### 3. Modal detail proyek gagal terbuka
**Penyebab:** `openPfModal()` mereferensikan elemen `#pf-modal-github` yang sudah tidak ada, sehingga fungsi berhenti sebelum galeri dirender. Foto galeri juga belum punya listener lightbox.
**Perbaikan:** referensi `#pf-modal-github` dihapus dan setiap foto galeri kini membuka `#lightbox` saat diklik.

### 4. Bubble WhatsApp muncul otomatis
**Penyebab:** `setTimeout` yang memaksa bubble tampil setelah 3 detik.
**Perbaikan:** `setTimeout` dihapus. Bubble hanya muncul saat ikon WhatsApp diklik.

### 5. Pembaruan teks testimoni
Kalimat dan nama pengirim pada array `testimonials` dibuat lebih natural dan sehari-hari.

### 6. Penambahan dark mode
Tombol toggle tema di navbar, palet gelap lewat `:root[data-theme="dark"]`, dan preferensi tersimpan di `localStorage`.

### 7. Jarak tombol dark mode di navbar
**Perbaikan:** `.nav-inner` memakai `justify-content: flex-start`, menu didorong ke kanan dengan `margin-left: auto`, dan tombol toggle diberi jarak kecil. Di mobile (hamburger) layout tetap `space-between`.

### 8. Perubahan nama dan penambahan PWA, bilingual, dan bottom nav
Penulisan nama di seluruh konten disamakan menjadi **KA Inovasi Digital**. Ditambahkan PWA (`manifest.webmanifest`, `sw.js`, modal install), dua bahasa (`scripts/i18n.js`), bottom navigation untuk mobile, dan peta lokasi.

### 9. Testimoni menjadi marquee
Carousel testimoni diganti marquee yang berjalan terus lewat `requestAnimationFrame`, sehingga tetap bergerak walau pengguna mengaktifkan "kurangi animasi" di sistemnya. Gerakan berhenti saat di-hover atau disentuh.

### 10. Paket harga disamakan dengan proposal
Tiga paket (Basic, Profesional, Custom), daftar fitur, dan nama paket kini sama dengan proposal penawaran. Kartu memakai kepala gradien biru bersudut diagonal dengan pola kotak, penanda fitur belah ketupat, tombol "Konsultasi Sekarang" yang membuka WhatsApp, dan banner "Butuh solusi khusus?". Pilihan "Jenis Website" di formulir dan tautan layanan di footer ikut diperbarui, dan `VERSION` di `sw.js` dinaikkan ke `v2`.

> Catatan: nomor 1–4 adalah perbaikan logika JavaScript (nomor 2 juga menyentuh CSS), nomor 5 hanya perubahan teks testimoni, nomor 6 dan 8–10 adalah fitur atau pembaruan, dan nomor 7 adalah perbaikan tata letak navbar.

## Kontak

- WhatsApp: +62 823-2364-7641
- Email: kainovasidigital@gmail.com
- Alamat: Karangnongko, Nalumsari, Jepara, Jawa Tengah
- TikTok: [@innovcode](https://www.tiktok.com/@innovcode)
- GitHub: [github.com/khoirulanam5](https://github.com/khoirulanam5)