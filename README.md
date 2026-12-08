# Scholar View — Sistem Pelacakan Kompetisi & Portofolio Mahasiswa

Prototipe aplikasi web dan dashboard analitik untuk mendokumentasikan, memantau, dan mempublikasikan rekam jejak kompetisi mahasiswa Program Studi Computer Science.

## Tautan Terkait
- **Dashboard Looker Studio:** (https://datastudio.google.com/reporting/3395cd77-876c-4fba-97f4-766e6fbbbd3e)
- **Google Sheets Master:** (https://docs.google.com/spreadsheets/d/1YAKJ3pjI1hOmT-j-RKrAZYWbxZOcKtRwN4Avhxwg-Hs/edit?usp=sharing)
- **Live Preview (AI Studio):** (https://ai.studio/apps/81765d13-63b2-4bb8-b6eb-8ac0120a3299)

## Fitur Utama
1. **Beranda / Ringkasan:** 4 KPI cards (Total Keikutsertaan, Total Juara, Win Rate, Mahasiswa Aktif), distribusi kategori & tingkat lomba, serta pencarian cepat NIM/Nama.
2. **Data Tim & Lomba:** Tabel interaktif dengan filter tingkat, kategori, capaian, pencarian teks, dan *drill-down* anggota tim ke profil individu.
3. **Profil Mahasiswa (Scholar View):** Header profil akademik, statistik individu, dan daftar kartu proyek lengkap dengan tautan repositori serta bukti sertifikat.
4. **Integrasi Data Live:** Sinkronisasi otomatis dengan Google Sheets melalui Google Apps Script JSON API (`doGet`), dilengkapi konversi tanggal WIB (`Asia/Jakarta`) dan *fallback* data lokal.

## Cara Menjalankan Secara Lokal
```bash
npm install
npm run dev
```

## Tim Pengembang
- Raihan Khalis Hartono - (2702249341)
- Devan Najwan Prayogo - (2702325350)
- Razka Nadhif Putra Pradep - (2602096823)
