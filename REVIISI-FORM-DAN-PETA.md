# Revisi Form & Jalur ke Peta

Status: usulan untuk form "Form Input Plan dan Progres" yang sekarang.
Belum diterapkan. Data contoh di bawah tidak nyata.

## Prinsip

1. Satu baris = satu kejadian (satu tiket).
2. Kunci segmen wajib dan seragam: `segment_id` + `km`.
3. Koordinat desimal degree, divalidasi rentangnya.
4. Setiap simpan menghasilkan: 1 baris di sheet + laporan Doc/Slides +
   (kalau perlu) data KML untuk peta.
5. Draft tidak boleh hilang hanya karena 5 menit meninggalkan halaman.

## Field form (usulan)

Wajib:

1. No tiket otomatis, mis. `TTHG-YYMMNNN` — tidak diketik lagi.
2. Segment/Rute: dropdown dari sheet, wajib. Ini kunci utama, bukan Subject.
3. KM: angka, lebih dari nol.
4. Koordinat titik: latitude & longitude, plus sumber (GPS/manual) dan akurasi.
5. Tikor/JB.
6. Jenis: gangguan / tikor.
7. Tanggal & jam mulai (datetime).
8. PIC.
9. Input By.
10. Status: default Open.

Mendukung:

11. Core/Strand, Link/Interval.
12. Deskripsi singkat (dulu jadi "Subject") — opsional, bukan kunci.
13. Hasil ukur: parameter, nilai, satuan (mis. POWER -18,2 dBm).
14. Dispatch URC dan waktu pulih.
15. Langkah perbaikan: tanggal, mulai, selesai, Hold, deskripsi.
    Durasi dan MTTR tanpa hold dihitung otomatis.
16. Foto maksimal 6, tersimpan ke Drive dengan link.
17. Catatan.

Diubah/dihapus:

- "Subject" bebas: jadi deskripsi opsional, jangan dipakai sebagai kunci.
- "Issue (Kategori)": tetap, tapi bukan kunci pencarian KML.
- Ticket No manual: diganti nomor otomatis + cek duplikat.

## Alur data

1. Simpan → Apps Script menulis 1 baris ke sheet (sumber utama).
2. Apps Script membuat/ memperbarui data KML untuk jalur segmen di folder peta.
3. Peta menampilkan titik dari sheet dan jalur dari KML.
4. Popup tiket memuat data kejadian dan riwayat segmen yang sama (urut tanggal).

Kalau peta hanya bisa baca KML, jadikan KML sebagai wrapper: satu file
per segmen berisi garis jalur + semua titik kejadian, bukan satu file per tiket.

## Skenario uji (pakai data uji, bukan data nyata)

Persiapan: akun tester, segmen uji "TEST-A KM 15" dengan KML uji,
backup sheet.

1. Isi tiket uji `TEST-0001`, segment `TEST-A`, KM 15, koordinat di KML,
   satu foto, status Open → simpan.
2. Cek sheet: 1 baris baru, nomor tiket otomatis, field sesuai, waktu server.
3. Cek Drive: KML/data baru ada dan namanya cocok dengan kunci segmen.
4. Buka peta untuk tiket itu: titik di lokasi benar (jarak < 10 m dari target),
   jalur tampil, popup berisi data, riwayat segmen memuat tiket baru.
5. Coba duplikat: masukkan TT sama → harus ditolak/peringatkan, tidak ada baris baru.
6. Coba koordinat salah (0,0 atau di luar rentang) → harus ditolak.
7. Coba draft: isi sebagian, tinggalkan lebih lama dari batas draft → data masih ada.
8. Ubah status ke Closed → tiket terkunci, laporan Doc/Slides terbuat, tidak bisa edit.
9. Cek notifikasi Telegram kalau fitur itu dipakai.

Kriteria lulus: langkah 1–8 berjalan tanpa mengisi data manual di sheet,
titik peta cocok, duplikat dan koordinat salah ditolak.

## Yang perlu kamu siapkan

- Export/code Apps Script-nya kalau mau revisi benar-benar diterapkan.
- Nama folder Drive tempat KML disimpan dan struktur sheet yang dipakai.
- Keputusan: peta membaca sheet langsung, atau tetap lewat KML.
