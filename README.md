# Absensi Mahasiswa

Project UAS RPL Kelompok 1

Aplikasi web sederhana untuk mencatat absensi mahasiswa. Dibuat sebagai tugas UAS dengan penerapan DevOps, manajemen risiko, CI/CD menggunakan GitHub Actions, dan analisis bug.

## Fitur
- Login
- Input absensi (hadir, izin, sakit)
- Data mahasiswa dan kelas/mata kuliah
- Rekap absensi

## Teknologi
- HTML, CSS, JavaScript
- Penyimpanan data: localStorage browser (tanpa database)
- Testing: Jest
- GitHub dan GitHub Actions (CI/CD), deployment ke GitHub Pages

## Struktur Folder
```
src/                  kode program
tests/                pengujian otomatis
docs/                 dokumentasi (manajemen risiko, DevOps, laporan bug)
.github/workflows/    workflow GitHub Actions
```

## Cara Menjalankan
Buka file `src/index.html` di browser.

## Cara Menjalankan Tes
```
npm install
npm test
```

## Alur Kerja Tim
1. Ambil versi terbaru: `git checkout develop` lalu `git pull`
2. Buat branch baru: `git checkout -b feature/nama-fitur`
3. Commit dan push branch
4. Buat Pull Request ke `develop`
5. Review dan merge oleh ketua setelah tes otomatis lulus

Jangan push langsung ke `main` atau `develop`.

## Anggota Kelompok
Hasby Hasyim [F5212520042]
Sinaan Az-Zufar [F5212520043]
Putri Damayanti [F5212520050]
Rabiatul Al Adawiyah [F5212520052]
Nabhita Akhilla [F5212520057]
Widyo prabowo [F5212520068]
Moh.Trian Firmansa [F5212520079]
