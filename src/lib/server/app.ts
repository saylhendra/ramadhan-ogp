import postgres from 'postgres';
import { dev } from '$app/env';
import {
	ADMIN_EMAILS,
	AUTH_SECRET,
	DATABASE_URL,
	SMTP_HOST,
	SMTP_PASS,
	SMTP_PORT,
	SMTP_USER
} from '$app/env/private';
import { fallbackContent, type Content } from '../content.ts';
import { createAuth } from './auth.ts';
import { createMailer } from './mail.ts';
import { getContent } from './repo.ts';

/** Fungsi serverless: sedikit koneksi, dan tanpa prepared statement agar cocok dengan pooler. */
export const sql = DATABASE_URL
	? postgres(DATABASE_URL, { max: 3, idle_timeout: 20, connect_timeout: 8, prepare: false })
	: null;

export const mailer =
	SMTP_USER && SMTP_PASS
		? createMailer({ host: SMTP_HOST, port: SMTP_PORT, user: SMTP_USER, pass: SMTP_PASS })
		: null;

const send = mailer
	? mailer.sendCode
	: dev
		? async (_email: string, code: string) => console.info(`[dev] Kode masuk: ${code}`)
		: null;

/** null bila variabel lingkungan admin belum lengkap. */
export const admin =
	sql && AUTH_SECRET && ADMIN_EMAILS.length && send
		? { sql, emails: ADMIN_EMAILS, auth: createAuth({ sql, secret: AUTH_SECRET, admins: ADMIN_EMAILS, send }) }
		: null;

/** Isi terakhir yang berhasil dibaca oleh instance ini. */
let lastGood: Content | null = null;

export async function loadContent(): Promise<{ content: Content; fresh: boolean }> {
	if (!sql) return { content: fallbackContent, fresh: false };
	try {
		lastGood = await getContent(sql);
		return { content: lastGood, fresh: true };
	} catch (e) {
		console.error('Gagal membaca isi dari database:', e instanceof Error ? e.message : 'galat tak dikenal');
		return { content: lastGood ?? fallbackContent, fresh: false };
	}
}
