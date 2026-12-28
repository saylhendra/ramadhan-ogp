import { describe, expect, it } from 'vitest';
import { coords, formatPhone, rupiah, waLink } from '../src/lib/config.ts';
import { defaultSettings, fallbackContent } from '../src/lib/content.ts';
import { defaultEvents as events } from '../src/lib/events.ts';
import { toIcs } from '../src/lib/ics.ts';
import { jadwalKemenag } from '../src/lib/jadwal-kemenag.ts';
import { calculate, prayerTimes, skyAt } from '../src/lib/prayer.ts';
import { createSchedule, related, statusOf, whenLabel } from '../src/lib/schedule.ts';
import * as t from '../src/lib/time.ts';

const hm = (v: string) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3));
const { ramadhan, budget } = defaultSettings;
const s = createSchedule({ events, settings: defaultSettings });
const ev = (id: string) => events.find((e) => e.id === id)!;

describe('waktu WIB', () => {
	it('memakai tanggal WIB, bukan UTC', () => {
		expect(t.wibDate(new Date('2027-02-07T17:30:00Z'))).toBe('2027-02-08');
		expect(t.wibMinutes(new Date('2027-02-07T17:30:00Z'))).toBe(30);
		expect(t.atWib('2027-02-08', 30).toISOString()).toBe('2027-02-07T17:30:00.000Z');
	});
	it('memformat tanggal, rentang, jam, dan hitung mundur', () => {
		expect(t.formatDate('2027-02-07')).toBe('Ahad, 7 Februari 2027');
		expect(t.formatRange('2027-02-20', '2027-02-21')).toBe('20–21 Februari 2027');
		expect(t.formatRange('2027-02-08', '2027-03-09')).toBe('8 Februari – 9 Maret 2027');
		expect(t.formatRange('2027-04-04', '2027-04-04')).toBe('Ahad, 4 April 2027');
		expect(t.formatClock(273)).toBe('04.33');
		expect(t.countdown(3_661_000)).toEqual({ jam: 1, menit: 1, detik: 1 });
		expect(t.countdown(-5)).toEqual({ jam: 0, menit: 0, detik: 0 });
		expect([t.weekday('2027-02-08'), t.dayOfMonth('2027-02-08'), t.monthShort('2027-02-08')]).toEqual(['Senin', 8, 'Feb']);
	});
});

describe('waktu shalat', () => {
	it('memakai jadwal Kemenag untuk seluruh 30 hari puasa', () => {
		for (let d = 1; d <= ramadhan.days; d++) expect(jadwalKemenag[s.dateOfDay(d)]).toBeDefined();
		const p = prayerTimes('2027-02-08', coords.lat, coords.lng);
		const [imsak, , , , , maghrib] = jadwalKemenag['2027-02-08'].split(' ').map(hm);
		expect([p.imsak, p.maghrib]).toEqual([imsak, maghrib]);
	});
	it('hitungan sendiri paling jauh 2 menit dari Kemenag, dan aman untuk puasa', () => {
		for (const [date, row] of Object.entries(jadwalKemenag)) {
			const k = row.split(' ').map(hm);
			const c = calculate(date, coords.lat, coords.lng);
			[c.imsak, c.subuh, c.terbit, c.dzuhur, c.ashar, c.maghrib, c.isya].forEach((v, i) =>
				expect(Math.abs(v - k[i]), `${date} kolom ${i}`).toBeLessThanOrEqual(2)
			);
			if (date < ramadhan.start || date > s.lastFast) continue;
			expect(c.imsak).toBeLessThanOrEqual(k[0]);
			expect(c.maghrib).toBeGreaterThanOrEqual(k[5]);
		}
	});
	it('urut dan wajar setiap hari Ramadhan', () => {
		for (let d = 1; d <= ramadhan.days; d++) {
			const p = prayerTimes(s.dateOfDay(d), coords.lat, coords.lng);
			const order = [p.imsak, p.subuh, p.terbit, p.dzuhur, p.ashar, p.maghrib, p.isya];
			expect(order).toEqual([...order].sort((a, b) => a - b));
			expect(p.subuh - p.imsak).toBe(10);
		}
	});
	it('langit mengikuti waktu shalat', () => {
		const p = prayerTimes('2027-02-08', coords.lat, coords.lng);
		expect([60, p.subuh, 720, p.maghrib, p.isya].map((m) => skyAt(m, p))).toEqual(['malam', 'fajar', 'siang', 'senja', 'malam']);
	});
});

describe('jadwal', () => {
	it('sesuai tanggal proposal', () => {
		expect(t.weekday(ramadhan.start)).toBe('Senin');
		expect(s.lastFast).toBe('2027-03-09');
		expect(s.eid).toBe('2027-03-10');
		expect(ev('ied').start).toBe(s.eid);
		expect(events).toHaveLength(13);
		for (const id of ['tarhib', 'pawai', 'bazar', 'halal-bi-halal']) expect(t.weekday(ev(id).start)).toBe('Ahad');
		expect(t.weekday(ev('baksos').start)).toBe('Sabtu');
	});
	it('fase dan hari Ramadhan', () => {
		expect(['2027-02-07', '2027-02-08', '2027-03-09', '2027-03-10', '2027-04-04', '2027-04-05'].map(s.phaseOn)).toEqual(['pra', 'ramadhan', 'ramadhan', 'syawal', 'syawal', 'selesai']);
		expect([s.ramadhanDay('2027-02-07'), s.ramadhanDay('2027-02-08'), s.ramadhanDay('2027-03-09'), s.ramadhanDay('2027-03-10')]).toEqual([null, 1, 30, null]);
	});
	it('acara per tanggal: khusus dulu, lalu rutin', () => {
		expect(s.eventsOn('2027-02-20').map((e) => e.id)).toEqual(['dekorasi', 'sanlat', 'tarawih', 'tadarus', 'takjil']);
		expect(s.eventsOn('2027-01-27')).toEqual([]);
		expect(s.eventsOn('2027-01-31').map((e) => e.id)).toEqual(['tarhib', 'pawai', 'bazar']);
		expect(s.startsOn('2027-02-27').map((e) => e.id)).toEqual(['baksos', 'itikaf']);
	});
	it('status dan acara berikutnya', () => {
		expect(statusOf(ev('tarhib'), '2027-01-24')).toBe('hari-ini');
		expect(statusOf(ev('tarhib'), '2027-01-27')).toBe('mendatang');
		expect(statusOf(ev('zakat'), '2027-03-01')).toBe('berlangsung');
		expect(statusOf(ev('pawai'), '2027-02-01')).toBe('selesai');
		expect(s.nextEvent('2026-12-28')).toMatchObject({ event: { id: 'tarhib' }, date: '2027-01-24' });
		expect(s.nextEvent('2027-01-25')).toMatchObject({ event: { id: 'tarhib' }, date: '2027-01-31' });
		expect(s.nextEvent('2027-03-11')).toMatchObject({ event: { id: 'halal-bi-halal' } });
		expect(s.nextEvent('2027-04-05')).toBeNull();
		expect(whenLabel(ev('tarhib'))).toBe('Ahad, 24 Januari 2027 atau Ahad, 31 Januari 2027');
	});
});

describe('kegiatan sejenis', () => {
	it('hanya jenis yang sama, tanpa dirinya sendiri, terdekat lalu urut tanggal', () => {
		expect(related(events, ev('takjil')).map((e) => e.id)).toEqual(['zakat', 'baksos']);
		expect(related(events, ev('itikaf'), 1).map((e) => e.id)).toEqual(['sanlat']);
		expect(related(events, ev('tarhib'))).toHaveLength(3);
		expect(related([ev('ied')], ev('ied'))).toEqual([]);
	});
});

describe('infak dan kalender', () => {
	it('rincian anggaran sama dengan total proposal', () => {
		expect(budget.reduce((n, b) => n + b.amount, 0)).toBe(72_000_000);
		expect(rupiah(72_000_000)).toBe('Rp72.000.000');
		expect(waLink('088297793000', 'a & b')).toBe('https://wa.me/6288297793000?text=a%20%26%20b');
		expect(formatPhone('088297793000')).toBe('0882 9779 3000');
	});
	it('ICS: jam pasti memakai UTC, sepanjang hari memakai DATE', () => {
		const stamp = new Date('2027-01-01T00:00:00Z');
		const bazar = toIcs(ev('bazar'), stamp)!;
		expect(bazar).toContain('DTSTART:20270131T000000Z');
		expect(bazar).toContain('DTEND:20270131T133000Z');
		const sanlat = toIcs(ev('sanlat'), stamp)!;
		expect(sanlat).toContain('DTSTART;VALUE=DATE:20270220');
		expect(sanlat).toContain('DTEND;VALUE=DATE:20270222');
		for (const line of sanlat.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
	});
	it('ICS tidak dibuat untuk tanggal yang belum pasti', () => {
		expect(toIcs(ev('tarhib'), new Date())).toBeNull();
	});
});

describe('isi dari admin', () => {
	it('mengikuti hasil isbat yang berbeda', () => {
		const x = createSchedule({ events, settings: { ...defaultSettings, ramadhan: { start: '2027-02-09', days: 29, isbatConfirmed: true } } });
		expect([x.lastFast, x.eid, x.ramadhanDay('2027-02-08'), x.ramadhanDay('2027-02-09')]).toEqual(['2027-03-09', '2027-03-10', null, 1]);
		for (let d = 1; d <= 29; d++) expect(jadwalKemenag[x.dateOfDay(d)]).toBeDefined();
	});
	it('isi cadangan tidak menampilkan nomor rekening', () => {
		expect(fallbackContent.settings.donation.accountNumber).toBe('');
		expect(fallbackContent.events).toHaveLength(13);
	});
});
