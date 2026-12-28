/** Semua tanggal memakai WIB (UTC+7), apa pun zona waktu perangkat pengunjung. */
const WIB_MS = 7 * 3_600_000;
const DAY_MS = 86_400_000;

const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = [
	'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
	'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

/** 'YYYY-MM-DD' */
export type IsoDate = string;

export const wibDate = (now: Date): IsoDate =>
	new Date(now.getTime() + WIB_MS).toISOString().slice(0, 10);

/** Menit sejak 00.00 WIB, termasuk pecahan detik. */
export const wibMinutes = (now: Date): number =>
	((now.getTime() + WIB_MS) % DAY_MS) / 60_000;

/** Saat (Date) untuk tanggal WIB + menit sejak tengah malam. */
export const atWib = (date: IsoDate, minutes: number): Date =>
	new Date(Date.parse(date + 'T00:00:00Z') - WIB_MS + minutes * 60_000);

export const addDays = (date: IsoDate, n: number): IsoDate =>
	new Date(Date.parse(date + 'T00:00:00Z') + n * DAY_MS).toISOString().slice(0, 10);

export const diffDays = (from: IsoDate, to: IsoDate): number =>
	Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

const parts = (date: IsoDate) => {
	const d = new Date(date + 'T00:00:00Z');
	return { hari: HARI[d.getUTCDay()], tgl: d.getUTCDate(), bulan: BULAN[d.getUTCMonth()], tahun: d.getUTCFullYear() };
};

export const weekday = (date: IsoDate) => parts(date).hari;
export const dayOfMonth = (date: IsoDate) => parts(date).tgl;
export const monthShort = (date: IsoDate) => parts(date).bulan.slice(0, 3);

/** "Ahad, 7 Februari 2027" */
export function formatDate(date: IsoDate): string {
	const p = parts(date);
	return `${p.hari}, ${p.tgl} ${p.bulan} ${p.tahun}`;
}

/** "20–21 Februari 2027", "8 Februari – 9 Maret 2027", atau satu tanggal penuh. */
export function formatRange(start: IsoDate, end: IsoDate): string {
	if (start === end) return formatDate(start);
	const a = parts(start);
	const b = parts(end);
	return a.bulan === b.bulan
		? `${a.tgl}–${b.tgl} ${b.bulan} ${b.tahun}`
		: `${a.tgl} ${a.bulan} – ${b.tgl} ${b.bulan} ${b.tahun}`;
}

/** 273 -> "04.33" */
export function formatClock(minutes: number): string {
	const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
	return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`;
}

/** Selisih milidetik -> bagian hitung mundur. */
export function countdown(ms: number) {
	const s = Math.max(0, Math.floor(ms / 1000));
	return { jam: Math.floor(s / 3600), menit: Math.floor((s % 3600) / 60), detik: s % 60 };
}
