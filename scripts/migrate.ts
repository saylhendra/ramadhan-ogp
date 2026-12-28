/** Membuat tabel dan mengisi data awal satu kali. Aman dijalankan ulang: isi yang sudah ada tidak disentuh. */
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import postgres, { type Sql } from 'postgres';
import { defaultSettings } from '../src/lib/content.ts';
import { defaultEvents } from '../src/lib/events.ts';

export async function migrate(sql: Sql): Promise<boolean> {
	const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
	return sql.begin(async (tx) => {
		await tx.unsafe(schema);
		const seeded = await tx`
			insert into settings (id, data) values (1, ${tx.json(defaultSettings as never)})
			on conflict (id) do nothing returning id`;
		if (!seeded.length) return false;
		for (const e of defaultEvents)
			await tx`insert into events ${tx({
				id: e.id, title: e.title, grp: e.group, summary: e.summary, detail: e.detail, start_date: e.start, end_date: e.end,
				alt_date: e.altDate || null, time_text: e.time, start_time: e.startTime, end_time: e.endTime,
				place: e.place, audience: e.audience, pending: e.pending,
				contact_label: e.contactLabel, contact_message: e.contactMessage
			})}`;
		return true;
	});
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const url = process.env.DATABASE_URL;
	if (!url) {
		console.error('DATABASE_URL belum diisi. Lihat .env.example.');
		process.exit(1);
	}
	const sql = postgres(url, { max: 1, onnotice: () => {} });
	try {
		console.log((await migrate(sql)) ? 'Tabel dibuat dan data awal dari proposal diisi.' : 'Tabel sudah ada; isi tidak diubah.');
	} finally {
		await sql.end();
	}
}
