import { defaultEvents, type RamadhanEvent } from './events.ts';
import type { IsoDate } from './time.ts';

export interface Settings {
	/** Pengumuman singkat di bagian atas halaman; '' = tidak tampil. */
	notice: string;
	theme: string;
	ramadhan: { start: IsoDate; days: 29 | 30; isbatConfirmed: boolean };
	mosque: string;
	address: string;
	/** Angka saja, diawali 0. Nomor sekretariat, bukan nomor pribadi. */
	phone: string;
	donation: {
		story: string;
		bank: string;
		accountName: string;
		/** '' = kartu rekening tidak tampil. */
		accountNumber: string;
		/** null = belum dirilis bendahara, tidak tampil. */
		collected: { amount: number; asOf: IsoDate } | null;
	};
	/** Rencana penggunaan dana; totalnya menjadi kebutuhan dana. */
	budget: { label: string; amount: number }[];
}

export interface Content {
	events: RamadhanEvent[];
	settings: Settings;
}

/** Isi awal, dari Proposal Kegiatan Ramadhan 1448 H (draf Desember 2026). */
export const defaultSettings: Settings = {
	notice: '',
	theme: 'Menguatkan Takwa, Menumbuhkan Kepedulian',
	ramadhan: { start: '2027-02-08', days: 30, isbatConfirmed: false },
	mosque: 'Masjid Muniroh Abdullah Ar-Rukban No. 3',
	address:
		'Perumahan Muslim The Orchid Green Park, Jl. Rawa Bengkok, Kp. Kekupu, RT 06/RW 08, Kel. Pasir Putih, Kec. Sawangan, Kota Depok, Jawa Barat 16519',
	phone: '088297793000',
	donation: {
		story:
			'Selama masjid utama direnovasi, kita beribadah di masjid sementara. Saat hujan, atap berisiko bocor dan tampias bisa membasahi saf. Tanpa AC, ruang shalat bisa terasa gerah.\n\nInfak Bapak dan Ibu mendukung tarawih, tadarus, buka puasa bersama, dan paket sembako untuk tetangga yang membutuhkan.',
		bank: 'Bank Syariah Indonesia (BSI)',
		accountName: 'Yayasan Masjid Maar OGP',
		accountNumber: '7121706665',
		collected: null
	},
	budget: [
		{ label: 'Bakti sosial, 200 paket sembako', amount: 31_000_000 },
		{ label: 'I’tikaf 10 hari terakhir', amount: 10_350_000 },
		{ label: 'Halal bi halal', amount: 6_500_000 },
		{ label: 'Pesantren kilat anak', amount: 5_250_000 },
		{ label: 'Dekorasi Kampung Ramadhan dan hadiah lomba', amount: 5_000_000 },
		{ label: 'Tarawih, imam, dan konsumsi anak', amount: 4_900_000 },
		{ label: 'Publikasi, imsakiyah, dan sekretariat', amount: 2_750_000 },
		{ label: 'Kajian tarhib', amount: 2_000_000 },
		{ label: 'Pawai Ramadhan', amount: 1_500_000 },
		{ label: 'Shalat Id dan alas shalat', amount: 1_250_000 },
		{ label: 'Takjil harian', amount: 500_000 },
		{ label: 'Perlengkapan penyaluran zakat', amount: 500_000 },
		{ label: 'Bazar Ramadhan', amount: 500_000 }
	]
};

/**
 * Dipakai bila database tidak bisa dihubungi. Rekening sengaja dikosongkan: lebih baik warga
 * bertanya ke sekretariat daripada melihat nomor yang mungkin sudah diganti.
 */
export const fallbackContent: Content = {
	events: defaultEvents,
	settings: { ...defaultSettings, donation: { ...defaultSettings.donation, accountNumber: '' } }
};
