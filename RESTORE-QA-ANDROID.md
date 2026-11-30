# Panduan QA Restore — Lehan AI Film Studio

Dokumen ini untuk pengujian manual setelah build kandidat tersedia pada lingkungan uji. Jangan menguji restore pada satu-satunya salinan data produksi.

## Prasyarat keselamatan
1. Pastikan backup terbaru sudah diekspor dari aplikasi.
2. Salin file backup ke lokasi terpisah di HP (misalnya folder Download atau penyimpanan awan).
3. Jangan menghapus data aplikasi, cache, IndexedDB, atau file backup selama pengujian.
4. Gunakan workspace uji atau salinan data. Jangan melakukan restore ke workspace produksi yang berisi aset penting.
5. Catat versi/build aplikasi dan waktu pengujian.

## A. Pemeriksaan backup sebelum restore
- [ ] File backup dapat ditemukan dan ukuran file masuk akal.
- [ ] Jika memungkinkan, buat salinan kedua backup.
- [ ] Backup JSON dapat dibuka sebagai file teks dan memiliki struktur proyek yang diharapkan; jangan mengedit file asli.

## B. Pemeriksaan restore JSON
- [ ] Impor salinan backup JSON pada workspace uji.
- [ ] Pastikan aplikasi memberi hasil berhasil/gagal yang jelas.
- [ ] Pastikan daftar proyek, karakter, dan klip sesuai isi backup.
- [ ] Buka Master Reference Library dan periksa jumlah serta judul aset.
- [ ] Pastikan restore kedua dari file yang sama tidak menimpa aset lama dan tidak menggandakan tautan proyek secara keliru.
- [ ] Jika file tidak valid, pastikan aplikasi menolak restore dan workspace sebelumnya tetap utuh.

## C. Pemeriksaan kesinambungan karakter PUTRI TUJUH
Periksa visual asli di Master Character Sheet Revisi 02. Jangan menganggap teks profil saja sebagai bukti kecocokan wajah.
- [ ] Wajah dan identitas setiap karakter tetap sesuai referensi resmi.
- [ ] Pangeran Empang Kuala tetap memakai busana merah marun tua/burgundy sesuai potret marun resmi.
- [ ] Utusan Pangeran: Episode 1 marun; Episode 2 hijau.
- [ ] Jin Hulu Sungai Umai dan tujuh putri tidak tertukar aset atau profilnya.
- [ ] Gambar tampak samping, seluruh badan, dan kostum tetap berstatus menunggu verifikasi jika belum diverifikasi.

## D. Pemeriksaan Reference Library
- [ ] Aset lama yang sudah ada sebelum restore tetap tersedia.
- [ ] Aset hasil restore memiliki ID baru dan tidak menggantikan aset lama.
- [ ] Aset sementara dengan awalan `__lpp_restore_stage__` tidak tampil sebagai aset produksi.
- [ ] Backup ekspor berikutnya tidak memasukkan catatan staging sementara.
- [ ] Periksa aset yang tidak tertaut ke proyek; jangan menghapusnya secara manual sebelum audit.

## E. Uji kegagalan/interupsi — hanya pada workspace uji
- [ ] Gunakan backup uji yang dapat dipulihkan kembali.
- [ ] Simulasikan pembatalan/penutupan aplikasi hanya jika ada prosedur uji yang aman dan perangkat tidak berisi satu-satunya salinan data.
- [ ] Setelah aplikasi dibuka kembali, periksa proyek, aset lama, dan aset baru.
- [ ] Catat apakah ada aset tambahan yang tidak tertaut. Mekanisme ini tidak menjanjikan transaksi atomik lintas IndexedDB dan localStorage.

## F. Pemeriksaan Google Drive
- [ ] Login dengan akun pemilik backup yang benar.
- [ ] Pilih backup uji, bukan backup produksi satu-satunya.
- [ ] Pastikan proyek, karakter, klip, dan aset gambar pulih.
- [ ] Ulangi pemeriksaan kesinambungan karakter dan warna kostum di atas.

## Laporan hasil
Catat:
- Perangkat dan versi Android:
- Browser yang digunakan:
- Versi/build aplikasi:
- Nama file backup uji:
- Tanggal/waktu:
- Hasil tiap bagian (Lulus/Gagal/Belum diuji):
- Pesan kesalahan persis (jika ada):
- Screenshot bukti (hindari membagikan data pribadi):

## Batas validasi
Lolosnya pemeriksaan sintaks dan GitHub Actions tidak membuktikan keberhasilan IndexedDB di browser, pemulihan Google Drive, Firebase, Cloudflare runtime, atau perangkat Android. PR tidak boleh dianggap siap rilis sebelum pengujian runtime yang relevan selesai.
