# PRD — Glow Beauty: Aplikasi Toko Penjualan Skincare

> **Dokumen:** Product Requirements Document (PRD)
> **Nama Produk:** Glow Beauty
> **Jenis:** Aplikasi Web (Desktop-first, Mobile-friendly)
> **Versi:** v1.0 (Draft Perencanaan)
> **Tanggal:** 14 Juli 2026

---

## 1. Ringkasan Eksekutif

**Glow Beauty** adalah aplikasi web pencatat keuangan & penjualan yang dirancang khusus untuk toko skincare skala kecil. Aplikasi ini membantu pemilik toko mencatat **produk, harga, transaksi penjualan, pemasukan, pengeluaran, dan laporan** secara sederhana namun rapi.

Tampilan dirancang dengan konsep **luxury & elegan** (warna lembut, tipografi elegan, banyak ruang kosong) agar sesuai dengan citra produk skincare premium, sekaligus **mobile-friendly** karena mayoritas target segmen (pelajar, mahasiswa, wanita karir) mengakses lewat ponsel.

---

## 2. Latar Belakang & Masalah

Toko skincare kecil sering kesulitan memisahkan catatan penjualan, stok, dan keuangan. Pencatatan masih manual (buku tulis / spreadsheet acak) sehingga:
- Sulit melihat laba/rugi harian atau bulanan.
- Harga produk mudah tertukar saat promo.
- Tidak ada laporan terjadwal untuk evaluasi bisnis.

Glow Beauty hadir sebagai solusi ringan, tanpa kompleksitas akuntansi tingkat lanjut.

---

## 3. Tujuan Produk

| No | Tujuan | Indikator |
|----|--------|-----------|
| 1 | Mencatat transaksi penjualan dengan cepat | Waktu input < 30 detik per transaksi |
| 2 | Mengelola daftar produk & harga | CRUD produk tanpa pelatihan |
| 3 | Mencatat pemasukan & pengeluaran | Saldo & laba otomatis terhitung |
| 4 | Menyediakan laporan sederhana | Laporan harian/mingguan/bulanan |
| 5 | Tampilan elegan & nyaman di mobile | Responsif di layar 360px–1440px |

---

## 4. Target Pengguna

### 4.1 Pengguna Utama (User)
- **Pemilik toko skincare skala kecil** (UMKM, reseller, dropshipper).

### 4.2 Target Segmen Pelanggan Toko (Konteks Bisnis)
- **Pelajar & Mahasiswa** — budget terbatas, suka produk affordable.
- **Wanita Karir 20 tahun ke atas** — menghargai kemasan & experience premium.

> Catatan: Segmen di atas adalah *pelanggan toko*, bukan pengguna aplikasi. Aplikasi membantu pemilik memahami preferensi segmen ini (mis. kategori & rentang harga produk).

### 4.3 Persona
- **"Bu Sari" (35 th, pemilik toko)** — butuh laporan laba cepat, tidak mahir teknis, akses lewat laptop di rumah & HP saat di toko.

---

## 5. Ruang Lingkup (Scope)

### In Scope (v1.0)
- Manajemen Produk (tambah/edit/hapus, kategori, harga jual & modal)
- Transaksi Penjualan (keranjang sederhana, pilih produk & jumlah)
- Pencatatan Pemasukan & Pengeluaran (kategori)
- Dashboard ringkasan (saldo, total penjualan, laba hari ini)
- Laporan (harian, bulanan, per produk)
- Autentikasi pengguna (login sederhana 1 toko)

### Out of Scope (v1.0)
- Multi-toko / cabang
- Integrasi payment gateway (QRIS, e-wallet)
- POS offline & printer struk
- Modul pajak / akuntansi formal
- Marketplace / toko online publik

---

## 6. Fitur Utama

### 6.1 Dashboard (Beranda)
- Kartu ringkasan: Total Penjualan, Total Pengeluaran, Laba, Saldo Kas.
- Grafik sederhana penjualan 7 hari terakhir.
- Transaksi terbaru.

### 6.2 Manajemen Produk
- Field: Nama, Kategori (Serum, Moisturizer, Cleanser, dll), Harga Modal, Harga Jual, Stok, Satuan.
- Pencarian & filter kategori.
- Indikator stok menipis.

### 6.3 Transaksi Penjualan
- Pilih produk → tentukan jumlah → hitung total otomatis.
- Simpan sebagai 1 transaksi (tanggal, daftar item, total).
- Kurangi stok otomatis.

### 6.4 Pemasukan & Pengeluaran
- Pemasukan: selain dari penjualan (mis. setor tunai, refund masuk).
- Pengeluaran: beli stok, sewa, promosi, operasional.
- Kategori bebas / pilihan.

### 6.5 Laporan
- Laporan Keuangan (pemasukan vs pengeluaran vs laba).
- Laporan Penjualan per Produk (terlaris).
- Filter periode (harian / mingguan / bulanan).
- Export sederhana (cetak / PDF ringkas).

---

## 7. Kebutuhan Fungsional (Ringkas)

| ID | Kebutuhan |
|----|-----------|
| FR-01 | Sistem dapat membuat, membaca, mengubah, menghapus produk |
| FR-02 | Sistem dapat mencatat transaksi penjualan & mengurangi stok |
| FR-03 | Sistem dapat mencatat pemasukan & pengeluaran |
| FR-04 | Sistem menghitung laba = (total penjualan + pemasukan) − pengeluaran |
| FR-05 | Sistem menampilkan laporan berdasarkan filter periode |
| FR-06 | Pengguna dapat login & logout (1 akun toko) |
| FR-07 | Tampilan responsif & nyaman di layar mobile & desktop |

---

## 8. Kebutuhan Non-Fungsional

- **UI/UX:** Luxury & elegan — palet *soft neutral* (cream, rose gold, charcoal), tipografi serif/sans elegan, banyak *whitespace*.
- **Responsif:** Mobile-first friendly; breakpoint utama 360px, 768px, 1024px+.
- **Performa:** Dashboard & laporan dimuat < 2 detik.
- **Keamanan:** Password di-hash; akses data hanya untuk pemilik login.
- **Usabilitas:** Tanpa pelatihan; ikon & label jelas berbahasa Indonesia.

---

## 9. Model Data (Konsep Database — ERD)

> Untuk mata kuliah Database (DBS2). Berikut entitas utama:

| Entitas | Atribut Utama |
|---------|---------------|
| **User** | id_user (PK), username, password_hash, nama_toko |
| **Produk** | id_produk (PK), nama, kategori, harga_modal, harga_jual, stok, satuan |
| **Transaksi** | id_transaksi (PK), tanggal, total |
| **Detail_Transaksi** | id_transaksi (FK), id_produk (FK), jumlah, subtotal |
| **Keuangan** | id_keuangan (PK), tanggal, tipe (masuk/keluar), kategori, jumlah, keterangan |

**Relasi:**
- Transaksi `1 — N` Detail_Transaksi
- Produk `1 — N` Detail_Transaksi
- User `1 — N` Produk / Transaksi / Keuangan

---

## 10. Alur Pengguna (User Flow)

1. **Login** → Masuk ke Dashboard.
2. **Kelola Produk** → Tambah produk & harga.
3. **Catat Penjualan** → Buat transaksi dari produk.
4. **Catat Pengeluaran** → Input belanja/operasional.
5. **Lihat Laporan** → Evaluasi laba periode tertentu.

---

## 11. Rencana Pengembangan (Timeline Sederhana)

| Tahap | Aktivitas | Estimasi |
|-------|-----------|----------|
| 1 | Analisis & desain UI (Figma) + ERD | 1 minggu |
| 2 | Setup database & backend (CRUD) | 1–2 minggu |
| 3 | Frontend dashboard & fitur inti | 2 minggu |
| 4 | Laporan & responsivitas mobile | 1 minggu |
| 5 | Uji coba (Bu Sari) & perbaikan | 1 minggu |

---

## 12. Metrik Kesuksesan

- 100% fitur inti (produk, transaksi, keuangan, laporan) berfungsi.
- Pemilik bisa input transaksi < 30 detik.
- Tampilan valid di mobile & desktop tanpa *broken layout*.
- Laporan laba sesuai dengan perhitungan manual.

---

## 13. Catatan Penutup

Glow Beauty fokus pada **kesederhanaan + kemewahan visual**. Untuk UAS DBS2, prioritas utama adalah **desain database yang benar (ERD & relasi)** serta implementasi CRUD & laporan yang stabil.
