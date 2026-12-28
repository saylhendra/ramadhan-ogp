import type { IsoDate } from './time.ts';

export const groups = {
	menyambut: 'Menyambut Ramadhan',
	ibadah: 'Ibadah & belajar',
	berbagi: 'Berbagi',
	idulfitri: 'Idulfitri'
} as const;
export type GroupKey = keyof typeof groups;

/** Bentuk yang sama dipakai database, formulir admin, dan halaman warga. '' berarti kosong. */
export interface RamadhanEvent {
	id: string;
	title: string;
	group: GroupKey;
	summary: string;
	/** Penjelasan panjang, hanya tampil di halaman detail. */
	detail: string;
	start: IsoDate;
	end: IsoDate;
	/** Pilihan tanggal kedua bila tanggal belum diputuskan. */
	altDate: IsoDate | '';
	time: string;
	/** Jam pasti 'HH:MM' WIB; dipakai untuk kalender ponsel. */
	startTime: string;
	endTime: string;
	place: string;
	audience: string;
	/** Hal yang belum diputuskan panitia; ditampilkan apa adanya. */
	pending: string;
	/** Tombol WhatsApp ke sekretariat. */
	contactLabel: string;
	contactMessage: string;
}

const MASJID = 'Masjid sementara Muniroh Abdullah Ar-Rukban No. 3';
const LAPANGAN = 'Masjid sementara dan lapangan Orchid Green Park';

const kosong = { detail: '', altDate: '', startTime: '', endTime: '', pending: '', contactLabel: '', contactMessage: '' } as const;

/** Isi awal dari proposal. Setelah database terisi, perubahan dilakukan lewat halaman admin. */
export const defaultEvents: RamadhanEvent[] = [
	{
		...kosong,
		id: 'tarhib',
		title: 'Kajian Tarhib Ramadhan',
		group: 'menyambut',
		summary: 'Kajian pembuka untuk menyiapkan hati sebelum Ramadhan, dengan tema “Menguatkan Takwa, Menumbuhkan Kepedulian”.',
		start: '2027-01-24',
		end: '2027-01-24',
		altDate: '2027-01-31',
		time: 'Jam menyusul',
		place: MASJID,
		audience: 'Jamaah dan warga sekitar',
		pending: 'Tanggal dan pengisi kajian belum diputuskan.'
	},
	{
		...kosong,
		id: 'pawai',
		title: 'Pawai Ramadhan',
		group: 'menyambut',
		summary: 'Keliling perumahan sambil membagikan jadwal imsakiyah, tarawih, dan ifthar untuk warga. Warga sekitar mendapat jadwal imsakiyah dan bingkisan kecil.',
		start: '2027-01-31',
		end: '2027-01-31',
		time: 'Pukul 07.00 WIB sampai selesai',
		startTime: '07:00',
		place: 'Orchid Green Park dan lingkungan sekitar',
		audience: 'Seluruh warga'
	},
	{
		...kosong,
		id: 'bazar',
		title: 'Bazar Ramadhan',
		group: 'menyambut',
		summary: 'Stand makanan, minuman, pakaian, dan lainnya dari UMKM warga maupun UMKM luar perumahan.',
		start: '2027-01-31',
		end: '2027-01-31',
		time: 'Pukul 07.00–20.30 WIB',
		startTime: '07:00',
		endTime: '20:30',
		place: 'Area depan masjid',
		audience: 'Seluruh warga dan sekitarnya',
		contactLabel: 'Tanya soal stand',
		contactMessage: 'Assalamu’alaikum, saya ingin bertanya tentang stand Bazar Ramadhan 1448 H.'
	},
	{
		...kosong,
		id: 'tarawih',
		title: 'Tarawih & Kultum',
		group: 'ibadah',
		summary: 'Tarawih berjamaah dan kultum setiap malam. Tarawih pertama pada Ahad malam, 7 Februari.',
		start: '2027-02-07',
		end: '2027-03-08',
		time: 'Setiap malam, ba’da Isya',
		place: MASJID,
		audience: 'Jamaah dan warga sekitar',
		pending: 'Jadwal malam dengan bacaan 1 juz belum diputuskan.'
	},
	{
		...kosong,
		id: 'tadarus',
		title: 'Tadarus ba’da Tarawih',
		group: 'ibadah',
		summary: 'Membaca Al-Qur’an bersama, 1 juz setiap malam selama Ramadhan.',
		start: '2027-02-07',
		end: '2027-03-08',
		time: 'Setiap malam, ba’da Tarawih',
		place: MASJID,
		audience: 'Jamaah tarawih'
	},
	{
		...kosong,
		id: 'takjil',
		title: 'Takjil & Ifthar Harian',
		group: 'berbagi',
		summary: 'Berbuka bersama di masjid setiap hari puasa. Warga yang ingin menyumbang hidangan dapat menghubungi sekretariat.',
		start: '2027-02-08',
		end: '2027-03-09',
		time: 'Setiap hari, menjelang Maghrib',
		place: MASJID,
		audience: 'Seluruh warga dan sekitarnya',
		contactLabel: 'Ingin menyumbang takjil',
		contactMessage: 'Assalamu’alaikum, saya ingin menyumbang takjil/ifthar Ramadhan 1448 H. Mohon info jadwal yang masih kosong.'
	},
	{
		...kosong,
		id: 'dekorasi',
		title: 'Lomba Dekorasi Kampung Ramadhan',
		group: 'menyambut',
		summary: 'Hias rumah dan gang dengan tema Ramadhan. Ada kategori individu dan per gang. Tanggal yang tertera adalah masa penjurian.',
		start: '2027-02-13',
		end: '2027-03-07',
		time: 'Sepanjang masa penjurian',
		place: 'Rumah dan gang di Orchid Green Park dan Chiba Residence',
		audience: 'Seluruh warga OGP dan Chiba',
		pending: 'Pemenang diumumkan saat buka bersama warga atau Halal bi Halal; waktunya belum diputuskan.'
	},
	{
		...kosong,
		id: 'sanlat',
		title: 'Pesantren Kilat Ramadhan',
		group: 'ibadah',
		summary: 'Dua hari belajar dan bermain untuk anak-anak.',
		start: '2027-02-20',
		end: '2027-02-21',
		time: 'Jam menyusul',
		place: MASJID,
		audience: 'Anak laki-laki dan perempuan usia 5–12 tahun, warga OGP dan Chiba',
		contactLabel: 'Tanya pendaftaran anak',
		contactMessage: 'Assalamu’alaikum, saya ingin bertanya tentang pendaftaran Pesantren Kilat Ramadhan 1448 H.'
	},
	{
		...kosong,
		id: 'zakat',
		title: 'Penerimaan Zakat',
		group: 'berbagi',
		summary: 'Masjid menerima zakat warga dan menyalurkannya kepada mustahik di sekitar masjid dan perumahan.',
		start: '2027-02-22',
		end: '2027-03-09',
		time: 'Jam layanan menyusul',
		place: MASJID,
		audience: 'Seluruh warga',
		contactLabel: 'Tanya soal zakat',
		contactMessage: 'Assalamu’alaikum, saya ingin bertanya tentang pembayaran zakat Ramadhan 1448 H.'
	},
	{
		...kosong,
		id: 'baksos',
		title: 'Bakti Sosial Paket Sembako',
		group: 'berbagi',
		summary: 'Pembagian paket sembako untuk keluarga dhuafa di sekitar masjid dan perumahan.',
		start: '2027-02-27',
		end: '2027-02-27',
		time: 'Jam menyusul',
		place: MASJID,
		audience: 'Dhuafa di lingkungan sekitar',
		pending: 'Tanggal masih rencana.'
	},
	{
		...kosong,
		id: 'itikaf',
		title: 'I’tikaf 10 Hari Terakhir',
		group: 'ibadah',
		summary: 'Kajian, shalat tahajud, dan sahur bersama. Peserta perlu mendaftar lebih dulu.',
		start: '2027-02-27',
		end: '2027-03-09',
		time: 'Setiap malam',
		place: MASJID,
		audience: 'Warga OGP, Chiba, dan sekitarnya yang sudah mendaftar',
		pending: 'Tema, pengisi, dan tanggal masih tentatif.',
		contactLabel: 'Tanya pendaftaran I’tikaf',
		contactMessage: 'Assalamu’alaikum, saya ingin bertanya tentang pendaftaran I’tikaf Ramadhan 1448 H.'
	},
	{
		...kosong,
		id: 'ied',
		title: 'Shalat Idulfitri 1448 H',
		group: 'idulfitri',
		summary: 'Shalat Id berjamaah pada 1 Syawal 1448 H.',
		start: '2027-03-10',
		end: '2027-03-10',
		time: 'Jam menyusul',
		place: LAPANGAN,
		audience: 'Warga OGP, Chiba, dan sekitarnya',
		pending: 'Tanggal menunggu sidang isbat. Imam dan khatib menyusul.'
	},
	{
		...kosong,
		id: 'halal-bi-halal',
		title: 'Halal bi Halal',
		group: 'idulfitri',
		summary: 'Silaturahmi dan makan bersama seluruh warga setelah Idulfitri.',
		start: '2027-04-04',
		end: '2027-04-04',
		time: 'Jam menyusul',
		place: LAPANGAN,
		audience: 'Warga perumahan dan sekitarnya'
	}
];
