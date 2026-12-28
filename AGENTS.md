# Panduan untuk agen yang bekerja di repo ini

SvelteKit 3 + Svelte 5 (runes), TypeScript, PostgreSQL, Vercel. Teks untuk warga dan admin berbahasa Indonesia.

## Pembagian kerja saat ini

| Area | Pemegang |
| --- | --- |
| Tampilan halaman warga: `src/app.css`, `src/lib/components/*` (kecuali `Isian.svelte`), markup dan gaya di `src/routes/+page.svelte` | Codex |
| Admin dan data: `src/routes/admin/**`, `src/lib/components/Isian.svelte`, `src/lib/server/**`, `src/hooks.server.ts`, `src/env.ts`, `src/lib/{content,events,schedule,validate,ics,prayer,time}.ts`, `src/routes/+page.server.ts`, `db/`, `scripts/`, `tests/`, `vite.config.ts`, `package.json` | Claude |

Perlu mengubah berkas di area lain? Buat perubahan sekecil mungkin dan sebutkan di laporan.
Baca ulang berkas tepat sebelum mengedit; agen lain bisa saja baru mengubahnya. Jangan `git checkout`, `reset`, atau `stash`.

## Yang harus tetap berlaku di tampilan

- Isi berasal dari database lewat props (`settings`, `schedule`, `events`, `phone`). Jangan tulis tanggal, rekening, alamat, atau nama acara langsung di komponen.
- `id` bagian (`hari-ini`, `kegiatan`, `imsakiyah`, `infak`, `lokasi`, `acara-<id>`) dan kelas `.jangan-cetak` dipakai navigasi, tautan, dan versi cetak.
- `now` bernilai `null` di server. Halaman harus tetap terbaca tanpa JavaScript.
- CSP melarang skrip, font, dan gambar dari domain lain. Font dipasang lewat paket `@fontsource`.
- Token warna di `:root` juga dipakai halaman admin. Warna khusus halaman warga ditaruh di `.ramadhan`.
- Untuk segala usia: teks isi minimal kontras 4,5:1, target sentuh minimal 44 px, tanpa gulir samping mulai lebar 320 px, dan tetap utuh pada tiga ukuran teks (`data-teks` kosong, `1`, `2`).
- Rekening bisa kosong (`accountNumber === ''`); kartu infak harus tetap masuk akal.
- Acara dengan `altDate` atau `pending` wajib tampak belum pasti.

## Memeriksa

```sh
npm run check
docker compose up -d --wait && npm test
npm run build
```
