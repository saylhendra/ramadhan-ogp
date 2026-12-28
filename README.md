# Ramadhan 1448 H, OGP & Chiba

Halaman informasi Ramadhan untuk warga Orchid Green Park dan Chiba Residence.
SvelteKit 3, Svelte 5, TypeScript, PostgreSQL. Berjalan di Vercel, sama seperti masjidogp.or.id.

- Halaman warga: `/`
- Detail satu kegiatan: `/kegiatan/<id>`, bisa dibagikan langsung ke warga
- Halaman admin: `/admin`, masuk dengan kode 6 angka yang dikirim ke email admin

## Menjalankan di komputer sendiri

```sh
npm install
cp .env.example .env          # isi AUTH_SECRET dan ADMIN_EMAILS; SMTP boleh kosong
docker compose up -d --wait   # PostgreSQL khusus proyek ini, port 5433
npm run db:migrate            # buat tabel dan isi data awal dari proposal
npm run dev                   # http://localhost:5173
```

Tanpa SMTP, kode masuk tampil di terminal. Ini hanya berlaku pada mode dev.
Database lokal tersimpan di memori: isinya hilang setiap kali container berhenti.

```sh
npm run check    # periksa tipe
npm test         # butuh database lokal menyala
npm run build
```

## Menyiapkan admin di Vercel

1. **Proyek.** Di Vercel, impor repo GitHub ini. Framework terdeteksi sebagai SvelteKit.
2. **Database.** Buat PostgreSQL (misalnya Neon lewat Vercel Marketplace), wilayah Singapura. Pakai alamat *pooled*.
3. **Email pengirim.** Siapkan satu akun Gmail milik DKM, aktifkan Verifikasi 2 Langkah, lalu buat App Password
   di <https://myaccount.google.com/apppasswords>. Jangan pakai kata sandi Gmail biasa.
4. **Environment Variables**, untuk Production saja:

   | Nama | Isi |
   | --- | --- |
   | `DATABASE_URL` | alamat PostgreSQL |
   | `AUTH_SECRET` | hasil `openssl rand -base64 48` |
   | `ADMIN_EMAILS` | email 2-3 admin, dipisah koma |
   | `SMTP_USER` | akun Gmail pengirim |
   | `SMTP_PASS` | App Password dari langkah 3 |

5. **Isi awal database.** Jalankan sekali dari komputer: `DATABASE_URL='...' npm run db:migrate`.
   Aman diulang; isi yang sudah ada tidak ditimpa.
6. **Domain.** Di Vercel, tambahkan `ramadhan.masjidogp.or.id`. Vercel menampilkan data CNAME; masukkan data itu
   di pengelolaan DNS Rumahweb.
7. Deploy ulang, buka `/admin`, lalu coba masuk.

**Menambah atau mencabut admin:** ubah `ADMIN_EMAILS`, lalu deploy ulang. Admin yang dicabut langsung kehilangan akses.

**Bila `db/schema.sql` berubah:** jalankan `npm run db:migrate` ke database Production sebelum deploy. Bila terbalik, halaman
warga menampilkan jadwal cadangan tanpa nomor rekening sampai migrasi dijalankan.

## Yang perlu diketahui

- Perubahan admin tampil di halaman warga dalam sekitar 1 menit.
- Bila dua admin mengubah data yang sama, yang menyimpan belakangan diberi tahu dan tidak menimpa.
- Setiap perubahan tercatat di tabel `history`, termasuk isi sebelumnya. Perubahan rekening juga dikirim ke email semua admin.
- Kode berlaku 10 menit, maksimal 5 percobaan, dan hanya di browser yang memintanya. Tiap email dapat meminta 5 kode per jam dan 10 per hari. Sesi berlaku 7 hari.
- Bila database mati, halaman warga menampilkan jadwal awal tanpa nomor rekening.
- Foto dan jadwal imsakiyah masih diubah lewat kode: `static/foto/`, `Galeri.svelte`, dan `src/lib/jadwal-kemenag.ts` (Februari-Maret 2027).

## Melihat tampilan tanggal lain

Tambahkan `?waktu=2027-02-20T17:30` (WIB) pada alamat halaman. Pita kuning menandai mode pratinjau.
