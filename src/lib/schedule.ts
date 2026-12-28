import type { Content } from './content.ts';
import type { RamadhanEvent } from './events.ts';
import { addDays, diffDays, formatDate, formatRange, type IsoDate } from './time.ts';

export type Phase = 'pra' | 'ramadhan' | 'syawal' | 'selesai';
export type Status = 'mendatang' | 'hari-ini' | 'berlangsung' | 'selesai';

/** '' = tidak perlu penanda. */
export const statusText: Record<Status, string> = {
	mendatang: '',
	'hari-ini': 'Hari ini',
	berlangsung: 'Sedang berlangsung',
	selesai: 'Sudah selesai'
};

export const lastDate = (e: RamadhanEvent): IsoDate => e.altDate || e.end;

export const occursOn = (e: RamadhanEvent, date: IsoDate): boolean =>
	(date >= e.start && date <= e.end) || date === e.altDate;

export function statusOf(e: RamadhanEvent, date: IsoDate): Status {
	if (date > lastDate(e)) return 'selesai';
	if (!occursOn(e, date)) return 'mendatang';
	return e.start === e.end ? 'hari-ini' : 'berlangsung';
}

export const whenLabel = (e: RamadhanEvent): string =>
	e.altDate ? `${formatDate(e.start)} atau ${formatDate(e.altDate)}` : formatRange(e.start, e.end);

/** Kegiatan sejenis dengan tanggal terdekat, urut tanggal. */
export const related = (events: RamadhanEvent[], e: RamadhanEvent, max = 3): RamadhanEvent[] =>
	events
		.filter((o) => o.group === e.group && o.id !== e.id)
		.sort((a, b) => Math.abs(diffDays(e.start, a.start)) - Math.abs(diffDays(e.start, b.start)))
		.slice(0, max)
		.sort((a, b) => a.start.localeCompare(b.start));

export type Schedule = ReturnType<typeof createSchedule>;

export function createSchedule({ events, settings: { ramadhan } }: Content) {
	const lastFast = addDays(ramadhan.start, ramadhan.days - 1);
	const eid = addDays(lastFast, 1);

	/** Rutin hampir sebulan penuh; bukan penanda "hari istimewa". */
	const isRoutine = (e: RamadhanEvent) => diffDays(e.start, e.end) >= ramadhan.days - 3;

	/** 1..30, atau null di luar Ramadhan. */
	const ramadhanDay = (date: IsoDate): number | null => {
		const n = diffDays(ramadhan.start, date) + 1;
		return n >= 1 && n <= ramadhan.days ? n : null;
	};

	return {
		days: ramadhan.days,
		lastFast,
		eid,
		isRoutine,
		ramadhanDay,
		dateOfDay: (day: number): IsoDate => addDays(ramadhan.start, day - 1),
		phaseOn(date: IsoDate): Phase {
			if (date < ramadhan.start) return 'pra';
			if (date <= lastFast) return 'ramadhan';
			return date === eid || events.some((e) => lastDate(e) >= date) ? 'syawal' : 'selesai';
		},
		/** Acara pada satu tanggal: yang khusus dulu, lalu yang rutin. */
		eventsOn(date: IsoDate): RamadhanEvent[] {
			const list = events.filter((e) => occursOn(e, date));
			return [...list.filter((e) => !isRoutine(e)), ...list.filter(isRoutine)];
		},
		/** Acara khusus yang mulai pada tanggal ini, untuk penanda pada untaian lampu. */
		startsOn: (date: IsoDate) =>
			events.filter((e) => !isRoutine(e) && (e.start === date || e.altDate === date)),
		/** Acara berikutnya yang belum mulai, dan tanggal terdekatnya. */
		nextEvent(date: IsoDate): { event: RamadhanEvent; date: IsoDate } | null {
			let best: { event: RamadhanEvent; date: IsoDate } | null = null;
			for (const event of events) {
				const start = [event.start, event.altDate].find((d) => d && d >= date);
				if (start && (!best || start < best.date)) best = { event, date: start };
			}
			return best;
		}
	};
}
