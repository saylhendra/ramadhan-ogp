/** Memakai PostgreSQL sungguhan dari compose.yaml, di skema sementara yang dihapus setelah selesai. */
import { randomBytes } from 'node:crypto';
import postgres, { type Sql } from 'postgres';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { migrate } from '../scripts/migrate.ts';
import { defaultSettings } from '../src/lib/content.ts';
import { createAuth } from '../src/lib/server/auth.ts';
import * as repo from '../src/lib/server/repo.ts';
import type { EventInput } from '../src/lib/validate.ts';

const url = process.env.TEST_DATABASE_URL ?? 'postgres://ramadhan:hanya-untuk-lokal@127.0.0.1:5433/ramadhan';
const schema = `uji_${randomBytes(4).toString('hex')}`;
let root: Sql;
let sql: Sql;
const A = 'admin.satu@example.com';

beforeAll(async () => {
	root = postgres(url, { max: 1, connect_timeout: 3, onnotice: () => {} });
	await root`create schema ${root(schema)}`.catch((e) => {
		throw new Error(`Database uji tidak siap. Jalankan: docker compose up -d --wait (${e.message})`);
	});
	sql = postgres(url, { max: 10, prepare: false, connection: { search_path: schema }, onnotice: () => {} });
	await migrate(sql);
});
afterAll(async () => {
	await sql?.end();
	await root?.unsafe(`drop schema if exists ${schema} cascade`);
	await root?.end();
});

describe('data awal', () => {
	it('diisi sekali; migrasi ulang tidak menimpa perubahan', async () => {
		const c = await repo.getContent(sql);
		expect(c.events).toHaveLength(13);
		expect(c.settings).toEqual(defaultSettings);
		expect(c.events[0]).toMatchObject({ id: 'tarhib', start: '2027-01-24', altDate: '2027-01-31' });
		expect(await migrate(sql)).toBe(false);
		expect(await repo.listEvents(sql)).toHaveLength(13);
	});
	it('database lama mendapat kolom penjelasan lengkap tanpa kehilangan isi', async () => {
		await sql`alter table events drop column detail`;
		expect(await migrate(sql)).toBe(false);
		const { events } = await repo.getContent(sql);
		expect(events).toHaveLength(13);
		expect(events.every((e) => e.detail === '')).toBe(true);
	});
	it('halaman warga tidak menerima email admin', async () => {
		expect(Object.keys((await repo.getContent(sql)).events[0])).not.toContain('updatedBy');
	});
});

describe('mengelola kegiatan', () => {
	const input: EventInput = {
		title: 'Buka Bersama', group: 'berbagi', summary: 's', detail: '', start: '2027-02-21', end: '2027-02-21', altDate: '', time: 't',
		startTime: '17:30', endTime: '', place: 'p', audience: 'a', pending: '', contactLabel: '', contactMessage: '', published: false
	};
	it('tambah, sembunyi, ubah, bentrok, hapus, dan riwayat', async () => {
		const id = await repo.createEvent(sql, A, input);
		expect((await repo.getContent(sql)).events.some((e) => e.id === id)).toBe(false);
		expect(await repo.updateEvent(sql, A, id, 1, { ...input, published: true, detail: 'a\nb', place: "'); drop table events;--" })).toBe('ok');
		expect((await repo.getContent(sql)).events.find((e) => e.id === id)).toMatchObject({ detail: 'a\nb', place: "'); drop table events;--" });
		expect(await repo.updateEvent(sql, 'admin.dua@example.com', id, 1, input)).toBe('bentrok');
		expect(await repo.deleteEvent(sql, A, id, 1)).toBe('bentrok');
		expect(await repo.deleteEvent(sql, A, id, 2)).toBe('ok');
		expect(await repo.getEvent(sql, id)).toBeUndefined();
		expect((await repo.recentHistory(sql)).slice(0, 3).map((h) => h.action)).toEqual(['Menghapus kegiatan', 'Mengubah kegiatan', 'Menambah kegiatan']);
		const [h] = await sql`select before from history where action = 'Menghapus kegiatan'`;
		expect(h.before.title).toBe('Buka Bersama');
	});
	it('dua admin menyimpan bersamaan: hanya satu yang berhasil', async () => {
		const id = await repo.createEvent(sql, A, input);
		const r = await Promise.all([1, 2, 3].map((n) => repo.updateEvent(sql, A, id, 1, { ...input, title: `v${n}` })));
		expect(r.filter((x) => x === 'ok')).toHaveLength(1);
	});
	it('pengaturan: simpan dan bentrok', async () => {
		const s = await repo.getSettings(sql);
		const r = await repo.updateSettings(sql, A, s.version, { ...s.data, notice: 'Halo' });
		expect(r).toMatchObject({ result: 'ok', before: { notice: '' } });
		expect((await repo.updateSettings(sql, A, s.version, s.data)).result).toBe('bentrok');
		expect((await repo.getContent(sql)).settings.notice).toBe('Halo');
	});
});

describe('masuk dengan kode', () => {
	const sent: { email: string; code: string }[] = [];
	const make = (admins = [A]) =>
		createAuth({ sql, secret: 'x'.repeat(40), admins, send: async (email, code) => void sent.push({ email, code }) });
	let auth: ReturnType<typeof createAuth>;
	beforeAll(() => void (auth = make()));
	const ask = async (email = A, ip = '1.1.1.1') => {
		const r = await auth.requestCode(email, ip);
		if ('error' in r) throw new Error(r.error);
		return { id: r.id, code: sent.at(-1)?.code ?? '' };
	};
	const wrong = (code: string) => String((Number(code) + 1) % 1_000_000).padStart(6, '0');

	beforeEach(async () => {
		sent.length = 0;
		await sql`delete from login_codes`;
	});

	it('kode benar membuka sesi, hanya sekali', async () => {
		const { id, code } = await ask('  Admin.Satu@Example.com ');
		expect(code).toMatch(/^\d{6}$/);
		const token = await auth.verifyCode(id, `${code.slice(0, 3)} ${code.slice(3)}`);
		expect(await auth.getSession(token!)).toBe(A);
		expect(await auth.verifyCode(id, code)).toBeNull();
		await auth.logout(token!);
		expect(await auth.getSession(token!)).toBeNull();
	});
	it('kode yang sama dikirim bersamaan hanya menghasilkan satu sesi', async () => {
		const { id, code } = await ask();
		const r = await Promise.all(Array.from({ length: 5 }, () => auth.verifyCode(id, code)));
		expect(r.filter(Boolean)).toHaveLength(1);
	});
	it('email tak terdaftar: jawaban sama, tidak ada email terkirim, email tidak disimpan', async () => {
		const r = await auth.requestCode('orang@lain.com', '2.2.2.2');
		expect(r).toHaveProperty('id');
		expect(sent).toHaveLength(0);
		expect((await sql`select email from login_codes`)[0].email).toBeNull();
	});
	it('mengunci setelah 5 tebakan salah, juga bila tebakan paralel', async () => {
		const { id, code } = await ask();
		await Promise.all(Array.from({ length: 12 }, () => auth.verifyCode(id, wrong(code))));
		expect((await sql`select attempts from login_codes where id = ${id}`)[0].attempts).toBe(5);
		expect(await auth.verifyCode(id, code)).toBeNull();
	});
	it('menolak kode kedaluwarsa, kode dari browser lain, dan masukan aneh', async () => {
		const a = await ask();
		await sql`update login_codes set expires_at = now() - interval '1 second' where id = ${a.id}`;
		expect(await auth.verifyCode(a.id, a.code)).toBeNull();
		const other = await auth.requestCode('orang@lain.com', '3.3.3.3');
		expect(await auth.verifyCode((other as { id: string }).id, a.code)).toBeNull();
		expect(await auth.verifyCode('bukan-uuid', a.code)).toBeNull();
		expect(await auth.verifyCode(a.id, 'abc')).toBeNull();
	});
	it('membatasi permintaan: jeda 60 detik, 5 per jam, dan antrean paralel', async () => {
		const r = await Promise.all(Array.from({ length: 6 }, () => auth.requestCode(A, '4.4.4.4')));
		expect(r.filter((x) => 'id' in x)).toHaveLength(1);
		for (let i = 0; i < 4; i++) {
			await sql`update login_codes set created_at = created_at - interval '2 minutes'`;
			expect(await auth.requestCode(A, '4.4.4.4')).toHaveProperty('id');
		}
		await sql`update login_codes set created_at = created_at - interval '2 minutes'`;
		expect(await auth.requestCode(A, '5.5.5.5')).toEqual({ error: 'terlalu-sering' });
	});
	it('membatasi satu alamat IP yang mencoba banyak email', async () => {
		const r = [];
		for (let i = 0; i < 22; i++) r.push(await auth.requestCode(`x${i}@y.com`, '6.6.6.6'));
		expect(r.filter((x) => 'id' in x)).toHaveLength(20);
	});
	it('admin yang dicabut dan sesi kedaluwarsa langsung kehilangan akses', async () => {
		const { id, code } = await ask();
		const token = (await auth.verifyCode(id, code))!;
		expect(await make([]).getSession(token)).toBeNull();
		await sql`update sessions set expires_at = now() - interval '1 second'`;
		expect(await auth.getSession(token)).toBeNull();
	});
});
