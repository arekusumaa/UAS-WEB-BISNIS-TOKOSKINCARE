# Glow Beauty — Aplikasi Toko Penjualan Skincare

Aplikasi web pencatat keuangan & penjualan untuk toko skincare skala kecil. Tampilan **luxury elegan** dengan tema **ungu pastel**, dirancang untuk desktop dan tetap mobile-friendly.

> Mata kuliah: Database (UASDBS2) — fokus utama adalah desain data (ERD & relasi) serta implementasi fitur CRUD & laporan yang stabil.

---

## Fitur Utama

| Modul | Keterangan |
|-------|------------|
| **Dashboard** | Ringkasan penjualan, pengeluaran, laba kotor, & saldo kas; grafik batang penjualan 7 hari; daftar transaksi terbaru; **panel peringatan** (stok menipis & produk mendekati/expired). |
| **Produk** | Tampilan kartu dengan **foto produk** (nama & harga tertera di foto), plus Brand, Kategori, Jenis Kulit, Kedaluwarsa (BBD), Harga Modal, Harga Jual, & Stok. CRUD lengkap + upload gambar. |
| **Transaksi** | Keranjang belanja, pilih produk & jumlah, **diskon**, pilih **pelanggan**, metode bayar (Tunai / Transfer / QRIS / E-Wallet), dan **struk otomatis** yang bisa dicetak. |
| **Keuangan** | Pencatatan pemasukan & pengeluaran, kategori, serta **supplier** (untuk restok/pembelian). |
| **Pelanggan** | Profil pelanggan: nama, no HP, jenis kulit, concern (jerawat/cerah/anti-aging), & catatan. |
| **Laporan** | Rekap keuangan (penjualan, pemasukan, pengeluaran, laba kotor), produk terlaris, & daftar transaksi per periode (bulanan / harian). |

---

## Cara Menjalankan

Aplikasi berbasis **Front-End murni** (HTML + CSS + JavaScript) tanpa server. Data disimpan di `localStorage` browser.

1. Buka file `index.html` langsung di browser (double-click), atau
2. Gunakan live server (opsional):
   ```bash
   # contoh dengan VS Code: ekstensi Live Server, klik kanan index.html -> Open with Live Server
   ```

### Login Demo
- **Username:** `admin`
- **Password:** `glow123`

---

## Struktur File

```
UASDBS2/
├── index.html      # Struktur halaman & layar login
├── styles.css      # Tema ungu pastel, layout desktop, kartu produk, struk
├── app.js          # Logika aplikasi, CRUD, laporan, & penyimpanan localStorage
├── PRD_Glow_Beauty.md  # Dokumen PRD (Product Requirements Document)
└── README.md       # File ini
```

---

## Model Data (Konsep ERD)

| Entitas | Atribut Utama |
|---------|---------------|
| **User** | id_user (PK), username, password_hash, nama_toko |
| **Produk** | id_produk (PK), nama, brand, kategori, skinType, expired, image, harga_modal, harga_jual, stok, satuan |
| **Transaksi** | id_transaksi (PK), tanggal, discount, payment, customerId, total |
| **Detail_Transaksi** | id_transaksi (FK), id_produk (FK), qty, subtotal |
| **Keuangan** | id_keuangan (PK), tanggal, tipe (masuk/keluar), kategori, supplier, jumlah, keterangan |
| **Pelanggan** | id_pelanggan (PK), nama, phone, skinType, concern, notes |

**Relasi:**
- `Transaksi` 1 — N `Detail_Transaksi`
- `Produk` 1 — N `Detail_Transaksi`
- `User` 1 — N `Produk` / `Transaksi` / `Keuangan`
- `Pelanggan` 1 — N `Transaksi` (customerId)

---

## Catatan Teknis

- **Penyimpanan:** `localStorage` (key: `glowbeauty`). Data awal (5 produk + contoh transaksi/keuangan + 2 pelanggan) otomatis dibuat saat pertama buka.
- **Gambar produk** disimpan sebagai base64 — hindari upload file terlalu besar (batas ~5 MB per origin browser).
- **Migrasi otomatis:** field baru (brand, skinType, expired, image, discount, payment, customerId, supplier) diisi default saat memuat data lama agar tidak error.
- **Struk:** dibuka di jendela baru via `window.print()` (izinkan popup).

---

## Pengembangan Lanjutan (opsional / di luar scope v1.0)

- Multi-toko / cabang
- Integrasi payment gateway (QRIS live, e-wallet API)
- Printer struk fisik & mode offline
- Modul pajak / akuntansi formal
- Ekspor laporan ke PDF/Excel
