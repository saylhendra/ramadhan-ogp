import type { RamadhanEvent } from './events.ts';
import { addDays } from './time.ts';

const esc = (s: string) => s.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
const compact = (s: string) => s.replace(/[-:]/g, '');

/** Lipat baris agar tidak lebih dari 75 oktet (RFC 5545), tanpa memotong karakter. */
function fold(line: string): string {
	const enc = new TextEncoder();
	let out = '';
	let size = 0;
	for (const ch of line) {
		const n = enc.encode(ch).length;
		if (size + n > 74) {
			out += '\r\n ';
			size = 1;
		}
		out += ch;
		size += n;
	}
	return out;
}

const utc = (date: string, time: string) =>
	compact(new Date(`${date}T${time}:00+07:00`).toISOString().slice(0, 19)) + 'Z';

/** null bila tanggal belum pasti, supaya warga tidak menyimpan tanggal yang salah. */
export function toIcs(e: RamadhanEvent, stamp: Date): string | null {
	if (e.altDate) return null;
	const timed = e.startTime && e.start === e.end;
	const when = timed
		? [
				`DTSTART:${utc(e.start, e.startTime)}`,
				...(e.endTime ? [`DTEND:${utc(e.end, e.endTime)}`] : [])
			]
		: [
				`DTSTART;VALUE=DATE:${compact(e.start)}`,
				`DTEND;VALUE=DATE:${compact(addDays(e.end, 1))}`
			];
	const note = [e.summary, `Waktu: ${e.time}`, e.pending].filter(Boolean).join('\n');
	return (
		[
			'BEGIN:VCALENDAR',
			'VERSION:2.0',
			'PRODID:-//DKM MAAR 3//Ramadhan 1448 H//ID',
			'BEGIN:VEVENT',
			`UID:${e.id}-1448h@ramadhan-ogp`,
			`DTSTAMP:${compact(stamp.toISOString().slice(0, 19))}Z`,
			...when,
			`SUMMARY:${esc(e.title)}`,
			`LOCATION:${esc(e.place)}`,
			`DESCRIPTION:${esc(note)}`,
			'TRANSP:TRANSPARENT',
			'END:VEVENT',
			'END:VCALENDAR'
		]
			.map(fold)
			.join('\r\n') + '\r\n'
	);
}
