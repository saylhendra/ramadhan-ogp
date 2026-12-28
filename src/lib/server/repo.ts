import { randomBytes } from 'node:crypto';
import type { Sql, TransactionSql } from 'postgres';
import type { Content, Settings } from '../content.ts';
import type { RamadhanEvent } from '../events.ts';
import { slug, type EventInput } from '../validate.ts';

export interface StoredEvent extends RamadhanEvent {
	published: boolean;
	version: number;
	updatedAt: Date;
	updatedBy: string;
}

export interface HistoryRow {
	id: string;
	at: Date;
	email: string;
	action: string;
	label: string;
}

/** 'bentrok' = admin lain sudah menyimpan lebih dulu, atau data sudah tidak ada. */
export type SaveResult = 'ok' | 'bentrok';

const columns = (sql: Sql | TransactionSql) => sql`
	id, title, grp as "group", summary, detail, start_date::text as start, end_date::text as end,
	coalesce(alt_date::text, '') as "altDate", time_text as time, start_time as "startTime",
	end_time as "endTime", place, audience, pending, contact_label as "contactLabel",
	contact_message as "contactMessage", published, version, updated_at as "updatedAt",
	updated_by as "updatedBy"`;

const toRow = (e: EventInput) => ({
	title: e.title,
	grp: e.group,
	summary: e.summary,
	detail: e.detail,
	start_date: e.start,
	end_date: e.end,
	alt_date: e.altDate || null,
	time_text: e.time,
	start_time: e.startTime,
	end_time: e.endTime,
	place: e.place,
	audience: e.audience,
	pending: e.pending,
	contact_label: e.contactLabel,
	contact_message: e.contactMessage,
	published: e.published
});

const log = (
	tx: TransactionSql,
	email: string,
	action: string,
	label: string,
	before: unknown,
	after: unknown
) => tx`
	insert into history (email, action, label, before, after)
	values (${email}, ${action}, ${label}, ${before === null ? null : tx.json(before as never)}, ${after === null ? null : tx.json(after as never)})`;

export async function getContent(sql: Sql): Promise<Content> {
	const [events, [settings]] = await Promise.all([
		sql<StoredEvent[]>`select ${columns(sql)} from events where published order by start_date, end_date desc, title`,
		sql<{ data: Settings }[]>`select data from settings`
	]);
	if (!settings) throw new Error('Tabel settings kosong. Jalankan npm run db:migrate.');
	// Jangan kirim email admin dan data internal ke halaman warga.
	return {
		events: events.map(({ published: _p, version: _v, updatedAt: _a, updatedBy: _b, ...e }) => e),
		settings: settings.data
	};
}

export const listEvents = (sql: Sql) =>
	sql<StoredEvent[]>`select ${columns(sql)} from events order by start_date, end_date desc, title`;

export const getEvent = async (sql: Sql, id: string): Promise<StoredEvent | undefined> =>
	(await sql<StoredEvent[]>`select ${columns(sql)} from events where id = ${id}`)[0];

export async function createEvent(sql: Sql, admin: string, input: EventInput): Promise<string> {
	const id = `${slug(input.title)}-${randomBytes(3).toString('hex')}`;
	await sql.begin(async (tx) => {
		await tx`insert into events ${tx({ id, ...toRow(input), updated_by: admin })}`;
		await log(tx, admin, 'Menambah kegiatan', input.title, null, input);
	});
	return id;
}

export const updateEvent = (
	sql: Sql,
	admin: string,
	id: string,
	version: number,
	input: EventInput
): Promise<SaveResult> =>
	sql.begin(async (tx) => {
		const [before] = await tx<StoredEvent[]>`select ${columns(tx)} from events where id = ${id} for update`;
		if (!before || before.version !== version) return 'bentrok' as const;
		await tx`
			update events set ${tx(toRow(input))}, version = version + 1, updated_at = now(), updated_by = ${admin}
			where id = ${id}`;
		await log(tx, admin, 'Mengubah kegiatan', input.title, before, input);
		return 'ok' as const;
	});

export const deleteEvent = (sql: Sql, admin: string, id: string, version: number): Promise<SaveResult> =>
	sql.begin(async (tx) => {
		const [before] = await tx<StoredEvent[]>`select ${columns(tx)} from events where id = ${id} for update`;
		if (!before || before.version !== version) return 'bentrok' as const;
		await tx`delete from events where id = ${id}`;
		await log(tx, admin, 'Menghapus kegiatan', before.title, before, null);
		return 'ok' as const;
	});

export const getSettings = async (sql: Sql) =>
	(
		await sql<{ data: Settings; version: number; updatedAt: Date; updatedBy: string }[]>`
			select data, version, updated_at as "updatedAt", updated_by as "updatedBy" from settings`
	)[0];

export const updateSettings = (
	sql: Sql,
	admin: string,
	version: number,
	data: Settings
): Promise<{ result: SaveResult; before: Settings | null }> =>
	sql.begin(async (tx) => {
		const [row] = await tx<{ data: Settings; version: number }[]>`select data, version from settings for update`;
		if (!row || row.version !== version) return { result: 'bentrok' as const, before: null };
		await tx`
			update settings set data = ${tx.json(data as never)}, version = version + 1, updated_at = now(), updated_by = ${admin}`;
		await log(tx, admin, 'Mengubah pengaturan', 'Informasi umum', row.data, data);
		return { result: 'ok' as const, before: row.data };
	});

export const recentHistory = (sql: Sql, limit = 15) =>
	sql<HistoryRow[]>`select id, at, email, action, label from history order by id desc limit ${limit}`;
