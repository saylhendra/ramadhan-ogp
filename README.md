# Ramadhan 1448 H, OGP & Chiba

Halaman informasi Ramadhan untuk warga Orchid Green Park dan Chiba Residence.
SvelteKit 3, Svelte 5, TypeScript. Hasil build berupa file statis (`build/`), tanpa server dan tanpa database.

```sh
npm install
npm run dev      # http://localhost:5173
npm run check    # periksa tipe
npm test         # uji logika + cakupan
npm run build    # hasil di build/
```

## Mengubah isi

| Yang berubah | File |
| --- | --- |
| Tanggal, jam, tempat, status acara | `src/lib/events.ts` |
| 1 Ramadhan hasil sidang isbat, rekening, anggaran, alamat, kontak, domain | `src/lib/config.ts` |
| Jadwal imsakiyah | `src/lib/jadwal-kemenag.ts` |
| Foto | `static/foto/` dan `src/lib/components/Galeri.svelte` |

- **Acara sudah pasti:** hapus `pending`. Bila ada `options`, hapus juga dan isi `start`/`end`.
- **Sidang isbat berbeda dari perkiraan:** ubah `ramadhan.start` atau `days`, lalu sesuaikan tanggal di `events.ts`
  dan tambahkan baris tanggal yang kurang di `jadwal-kemenag.ts`. `npm test` memeriksa kecocokan tanggal utama.
- **Dana terkumpul:** isi `donation.collected` dengan `amount` dan `asOf`. Selama `null`, angkanya tidak tampil.
- Jangan masukkan nama lengkap, nomor pribadi, atau blok rumah panitia; halaman ini publik.

## Melihat tampilan tanggal lain

Tambahkan `?waktu=2027-02-20T17:30` (WIB) pada alamat halaman. Pita kuning menandai mode pratinjau.
