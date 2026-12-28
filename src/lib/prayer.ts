import { jadwalKemenag } from './jadwal-kemenag.ts';
import type { IsoDate } from './time.ts';

/**
 * Selama Ramadhan: jadwal Kemenag Kota Depok yang disimpan di situs (jadwal-kemenag.ts).
 * Di luar itu: dihitung di perangkat dengan kriteria Kemenag (Subuh -20°, Isya -18°,
 * Ashar bayangan 1x, Imsak 10 menit sebelum Subuh). Ihtiyat 2 menit, dan 3 menit untuk
 * Dzuhur dan Maghrib supaya tidak pernah lebih awal dari jadwal Kemenag.
 */
export interface PrayerTimes {
	imsak: number;
	subuh: number;
	terbit: number;
	dzuhur: number;
	ashar: number;
	maghrib: number;
	isya: number;
}

export const LABEL = {
	imsak: 'Imsak',
	subuh: 'Subuh',
	dzuhur: 'Dzuhur',
	ashar: 'Ashar',
	maghrib: 'Maghrib',
	isya: 'Isya'
} as const;
export type PrayerKey = keyof typeof LABEL;

const IHTIYAT = 2;
const IHTIYAT_AMAN = 3;
const TZ = 7;
const rad = Math.PI / 180;
const sin = (d: number) => Math.sin(d * rad);
const cos = (d: number) => Math.cos(d * rad);
const tan = (d: number) => Math.tan(d * rad);

function sun(jd: number) {
	const d = jd - 2451545;
	const g = 357.529 + 0.98560028 * d;
	const q = 280.459 + 0.98564736 * d;
	const l = q + 1.915 * sin(g) + 0.02 * sin(2 * g);
	const e = 23.439 - 0.00000036 * d;
	const ra = Math.atan2(cos(e) * sin(l), cos(l)) / rad;
	let eqt = (q - ra) % 360;
	if (eqt > 180) eqt -= 360;
	if (eqt < -180) eqt += 360;
	return { decl: Math.asin(sin(e) * sin(l)) / rad, eqt: eqt / 15 };
}

const cache = new Map<string, PrayerTimes>();

export function prayerTimes(date: IsoDate, lat: number, lng: number): PrayerTimes {
	const official = jadwalKemenag[date];
	if (!official) return calculate(date, lat, lng);
	const [imsak, subuh, terbit, dzuhur, ashar, maghrib, isya] = official
		.split(' ')
		.map((v) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3)));
	return { imsak, subuh, terbit, dzuhur, ashar, maghrib, isya };
}

export function calculate(date: IsoDate, lat: number, lng: number): PrayerTimes {
	const key = `${date}|${lat}|${lng}`;
	const hit = cache.get(key);
	if (hit) return hit;

	const jd0 = Date.parse(date + 'T00:00:00Z') / 86_400_000 + 2440587.5 - TZ / 24;
	const noon = (t: number) => 12 + TZ - lng / 15 - sun(jd0 + t / 24).eqt;
	/** Jam saat matahari berada pada ketinggian `alt` derajat; side -1 pagi, +1 sore. */
	const at = (alt: (decl: number) => number, guess: number, side: -1 | 1) => {
		let t = guess;
		for (let i = 0; i < 2; i++) {
			const { decl } = sun(jd0 + t / 24);
			const h = Math.acos((sin(alt(decl)) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / rad / 15;
			t = noon(t) + side * h;
		}
		return t;
	};
	const asharAlt = (decl: number) => Math.atan(1 / (1 + tan(Math.abs(lat - decl)))) / rad;
	const safe = (hours: number, ihtiyat = IHTIYAT) => Math.ceil(hours * 60) + ihtiyat;

	const subuh = safe(at(() => -20, 5, -1));
	const times: PrayerTimes = {
		imsak: subuh - 10,
		subuh,
		terbit: Math.floor(at(() => -0.833, 6, -1) * 60) - IHTIYAT,
		dzuhur: safe(noon(12), IHTIYAT_AMAN),
		ashar: safe(at(asharAlt, 15, 1)),
		maghrib: safe(at(() => -0.833, 18, 1), IHTIYAT_AMAN),
		isya: safe(at(() => -18, 19, 1))
	};
	cache.set(key, times);
	return times;
}

export type Sky = 'malam' | 'fajar' | 'siang' | 'senja';

export function skyAt(minutes: number, t: PrayerTimes): Sky {
	if (minutes < t.imsak || minutes >= t.isya) return 'malam';
	if (minutes < t.terbit + 30) return 'fajar';
	if (minutes < t.maghrib - 45) return 'siang';
	return 'senja';
}
