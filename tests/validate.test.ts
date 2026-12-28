import { describe, expect, it } from 'vitest';
import { parseEvent, parseSettings, slug } from '../src/lib/validate.ts';

const form = (o: Record<string, string | string[]>) => {
	const f = new FormData();
	for (const [k, v] of Object.entries(o)) for (const x of [v].flat()) f.append(k, x);
	return f;
};
const event = {
	title: 'Buka Bersama', group: 'berbagi', summary: 'Buka bersama warga.', detail: '', start: '2027-02-21', end: '', altDate: '',
	time: 'Pukul 17.30 WIB', startTime: '17:30', endTime: '19:00', place: 'Masjid', audience: 'Warga', pending: '',
	contactLabel: '', contactMessage: '', published: 'on'
};
const settings = {
	notice: '', theme: 'Tema', start: '2027-02-08', days: '30', mosque: 'Masjid', address: 'Alamat', phone: '+62 882-9779-3000',
	story: 'Cerita', bank: 'BSI', accountName: 'Yayasan', accountNumber: '712 170 6665', collectedAmount: '', collectedAsOf: '',
	budgetLabel: ['Takjil', '', 'Zakat'], budgetAmount: ['Rp 500.000', '', '1000000']
};
const errs = (r: ReturnType<typeof parseEvent> | ReturnType<typeof parseSettings>) => (r.ok ? [] : Object.keys(r.errors));

describe('formulir kegiatan', () => {
	it('menerima isian benar dan mengisi tanggal selesai', () => {
		const r = parseEvent(form(event));
		expect(r).toMatchObject({ ok: true, value: { end: '2027-02-21', published: true, altDate: '' } });
	});
	it.each([
		[{ title: ' ' }, ['title']],
		[{ title: 'x'.repeat(81) }, ['title']],
		[{ detail: 'x'.repeat(2001) }, ['detail']],
		[{ group: 'constructor' }, ['group']],
		[{ start: '2027-02-30' }, ['start']],
		[{ start: '0207-02-21' }, ['start']],
		[{ start: '' }, ['start']],
		[{ end: '2027-02-20' }, ['end']],
		[{ altDate: '2027-02-21' }, ['altDate']],
		[{ altDate: '2027-02-28', end: '2027-02-22' }, ['altDate']],
		[{ startTime: '25:00', endTime: '' }, ['startTime']],
		[{ startTime: '', endTime: '19:00' }, ['startTime']],
		[{ endTime: '17:00' }, ['endTime']],
		[{ endTime: '7' }, ['endTime']],
		[{ contactLabel: 'Tanya' }, ['contactMessage']],
		[{ contactMessage: 'Halo' }, ['contactLabel']]
	])('menolak %o', (patch, keys) => expect(errs(parseEvent(form({ ...event, ...patch })))).toEqual(keys));
	it('penjelasan lengkap boleh kosong dan menyimpan baris baru', () => {
		expect(parseEvent(form(event))).toMatchObject({ ok: true, value: { detail: '' } });
		expect(parseEvent(form({ ...event, detail: ' 16.30 Kajian\r\n17.45 Berbuka ' }))).toMatchObject({ ok: true, value: { detail: '16.30 Kajian\n17.45 Berbuka' } });
	});
	it('slug aman untuk alamat', () => {
		expect(slug('I’tikaf & Sahur!')).toBe('i-tikaf-sahur');
		expect(slug('رمضان')).toBe('kegiatan');
	});
});

describe('formulir pengaturan', () => {
	it('merapikan nomor dan rupiah, melewati baris kosong', () => {
		const r = parseSettings(form({ ...settings, isbatConfirmed: 'on', collectedAmount: '12.500.000', collectedAsOf: '2027-01-10' }));
		expect(r).toMatchObject({
			ok: true,
			value: {
				phone: '088297793000',
				donation: { accountNumber: '7121706665', collected: { amount: 12_500_000, asOf: '2027-01-10' } },
				budget: [{ label: 'Takjil', amount: 500_000 }, { label: 'Zakat', amount: 1_000_000 }],
				ramadhan: { days: 30, isbatConfirmed: true }
			}
		});
	});
	it.each([
		[{ days: '31' }, ['days']],
		[{ phone: '12345' }, ['phone']],
		[{ accountNumber: 'abc' }, ['accountNumber']],
		[{ collectedAmount: '12,5 juta', collectedAsOf: '2027-01-10' }, ['collectedAmount']],
		[{ collectedAmount: '1000' }, ['collectedAsOf']],
		[{ budgetLabel: ['Takjil'], budgetAmount: ['banyak'] }, ['budget']],
		[{ budgetLabel: [''], budgetAmount: [''] }, ['budget']]
	])('menolak %o', (patch, keys) => expect(errs(parseSettings(form({ ...settings, ...patch })))).toEqual(keys));
});
