import type { Settings } from './content.ts';
import { groups, type GroupKey, type RamadhanEvent } from './events.ts';

export type Errors = Record<string, string>;
export type Result<T> = { ok: true; value: T } | { ok: false; errors: Errors };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const isDate = (v: string) => {
	if (!DATE.test(v)) return false;
	const d = new Date(v + 'T00:00:00Z');
	return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
};
/** Menangkap salah ketik tahun seperti 0207 atau 2072. */
const inSeason = (v: string) => v >= '2026-12-01' && v <= '2027-12-31';

function reader(form: FormData) {
	const errors: Errors = {};
	const raw = (name: string) => {
		const v = form.get(name);
		return typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim() : '';
	};
	return {
		errors,
		raw,
		text(name: string, max: number, required = true) {
			const v = raw(name);
			if (required && !v) errors[name] = 'Wajib diisi.';
			else if (v.length > max) errors[name] = `Maksimal ${max} huruf, sekarang ${v.length}.`;
			return v;
		},
		date(name: string, required = true) {
			const v = raw(name);
			if (!v) {
				if (required) errors[name] = 'Pilih tanggal.';
			} else if (!isDate(v)) errors[name] = 'Tanggal tidak dikenali.';
			else if (!inSeason(v)) errors[name] = 'Tanggal harus antara Desember 2026 dan Desember 2027.';
			return v;
		}
	};
}

export type EventInput = Omit<RamadhanEvent, 'id'> & { published: boolean };

export function parseEvent(form: FormData): Result<EventInput> {
	const f = reader(form);
	const start = f.date('start');
	const altDate = f.date('altDate', false);
	const value: EventInput = {
		title: f.text('title', 80),
		group: f.raw('group') as GroupKey,
		summary: f.text('summary', 400),
		detail: f.text('detail', 2000, false),
		start,
		end: f.date('end', false) || start,
		altDate,
		time: f.text('time', 80),
		startTime: f.raw('startTime'),
		endTime: f.raw('endTime'),
		place: f.text('place', 120),
		audience: f.text('audience', 120),
		pending: f.text('pending', 200, false),
		contactLabel: f.text('contactLabel', 40, false),
		contactMessage: f.text('contactMessage', 300, false),
		published: f.raw('published') === 'on'
	};
	const e = f.errors;
	if (!Object.hasOwn(groups, value.group)) e.group = 'Pilih jenis kegiatan.';
	if (!e.start && !e.end && value.end < start) e.end = 'Tanggal selesai tidak boleh sebelum tanggal mulai.';
	if (altDate && !e.altDate) {
		if (altDate <= start) e.altDate = 'Tanggal pilihan kedua harus setelah tanggal pertama.';
		else if (value.end !== start) e.altDate = 'Kosongkan tanggal selesai bila memakai pilihan tanggal kedua.';
	}
	if (value.startTime && !TIME.test(value.startTime)) e.startTime = 'Jam tidak dikenali.';
	if (value.endTime) {
		if (!TIME.test(value.endTime)) e.endTime = 'Jam tidak dikenali.';
		else if (!value.startTime) e.startTime = 'Isi jam mulai lebih dulu.';
		else if (value.endTime <= value.startTime) e.endTime = 'Jam selesai harus setelah jam mulai.';
	}
	if (value.contactLabel && !value.contactMessage) e.contactMessage = 'Isi pesan WhatsApp untuk tombol ini.';
	if (value.contactMessage && !value.contactLabel) e.contactLabel = 'Isi tulisan tombol untuk pesan ini.';
	return Object.keys(e).length ? { ok: false, errors: e } : { ok: true, value };
}

/** "31.000.000" atau "Rp31.000.000" -> 31000000 */
const money = (v: string) => {
	const s = v.replace(/^rp/i, '').replace(/[.\s]/g, '');
	return /^\d{1,12}$/.test(s) ? Number(s) : NaN;
};

export function parseSettings(form: FormData): Result<Settings> {
	const f = reader(form);
	const e = f.errors;

	const days = Number(f.raw('days'));
	if (days !== 29 && days !== 30) e.days = 'Pilih 29 atau 30 hari.';

	const phone = f.raw('phone').replace(/[\s-]/g, '').replace(/^\+?62/, '0');
	if (!/^0\d{8,13}$/.test(phone)) e.phone = 'Tulis nomor dengan awalan 0, misalnya 0812 3456 7890.';

	const accountNumber = f.raw('accountNumber').replace(/[\s.-]/g, '');
	if (!/^\d{6,20}$/.test(accountNumber)) e.accountNumber = 'Nomor rekening hanya angka, 6 sampai 20 digit.';

	let collected: Settings['donation']['collected'] = null;
	if (f.raw('collectedAmount')) {
		const amount = money(f.raw('collectedAmount'));
		if (Number.isNaN(amount)) e.collectedAmount = 'Tulis angka rupiah, misalnya 12.500.000.';
		collected = { amount, asOf: f.date('collectedAsOf') };
	}

	const labels = form.getAll('budgetLabel').map((v) => String(v).trim());
	const amounts = form.getAll('budgetAmount').map((v) => String(v).trim());
	const budget: Settings['budget'] = [];
	labels.forEach((label, i) => {
		if (!label && !amounts[i]) return;
		const amount = money(amounts[i] ?? '');
		if (!label || label.length > 80 || Number.isNaN(amount))
			e.budget = `Baris anggaran ${i + 1}: isi nama (maksimal 80 huruf) dan jumlah rupiah.`;
		budget.push({ label, amount });
	});
	if (!budget.length) e.budget = 'Isi minimal satu baris anggaran.';
	else if (budget.length > 40) e.budget = 'Maksimal 40 baris anggaran.';

	const value: Settings = {
		notice: f.text('notice', 200, false),
		theme: f.text('theme', 120),
		ramadhan: {
			start: f.date('start'),
			days: days as 29 | 30,
			isbatConfirmed: f.raw('isbatConfirmed') === 'on'
		},
		mosque: f.text('mosque', 120),
		address: f.text('address', 300),
		phone,
		donation: {
			story: f.text('story', 1000),
			bank: f.text('bank', 80),
			accountName: f.text('accountName', 80),
			accountNumber,
			collected
		},
		budget
	};
	return Object.keys(e).length ? { ok: false, errors: e } : { ok: true, value };
}

export function slug(title: string): string {
	return (
		title
			.normalize('NFKD')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, 40) || 'kegiatan'
	);
}
