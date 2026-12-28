import { createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import type { Sql } from 'postgres';

export const CODE_MINUTES = 10;
export const SESSION_DAYS = 7;
const MAX_ATTEMPTS = 5;
const PER_HOUR = 5;
const PER_DAY = 10;
const PER_IP_HOUR = 20;
const COOLDOWN_SECONDS = 60;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

interface Options {
	sql: Sql;
	secret: string;
	admins: string[];
	send: (email: string, code: string) => Promise<void>;
}

export function createAuth({ sql, secret, admins, send }: Options) {
	const hash = (purpose: string, value: string) =>
		createHmac('sha256', secret).update(`${purpose}:${value}`).digest('hex');

	return {
		/**
		 * Membuat kode dan mengirimnya bila email terdaftar. Hasilnya sama untuk email yang tidak
		 * terdaftar, supaya orang luar tidak bisa menebak siapa adminnya. `id` disimpan di cookie:
		 * kode hanya berlaku di browser yang memintanya.
		 */
		async requestCode(rawEmail: string, ip: string): Promise<{ id: string } | { error: 'terlalu-sering' }> {
			const email = rawEmail.trim().toLowerCase();
			const emailHash = hash('email', email);
			const ipHash = hash('ip', ip);
			const known = admins.includes(email);
			const id = randomUUID();
			const code = String(randomInt(1_000_000)).padStart(6, '0');

			const allowed = await sql.begin(async (tx) => {
				// Permintaan bersamaan untuk email yang sama diantrekan, agar batas tidak bisa dilompati.
				await tx`select pg_advisory_xact_lock(hashtextextended(${emailHash}, 0))`;
				await tx`delete from login_codes where created_at < now() - interval '1 day'`;
				await tx`delete from sessions where expires_at < now()`;
				const [n] = await tx<{ soon: number; hour: number; day: number; ip: number }[]>`
					select
						count(*) filter (where email_hash = ${emailHash} and created_at > now() - ${COOLDOWN_SECONDS} * interval '1 second')::int as soon,
						count(*) filter (where email_hash = ${emailHash} and created_at > now() - interval '1 hour')::int as hour,
						count(*) filter (where email_hash = ${emailHash})::int as day,
						count(*) filter (where ip_hash = ${ipHash} and created_at > now() - interval '1 hour')::int as ip
					from login_codes where email_hash = ${emailHash} or ip_hash = ${ipHash}`;
				if (n.soon > 0 || n.hour >= PER_HOUR || n.day >= PER_DAY || n.ip >= PER_IP_HOUR) return false;
				await tx`insert into login_codes ${tx({
					id,
					email: known ? email : null,
					email_hash: emailHash,
					ip_hash: ipHash,
					code_hash: hash('code', `${id}:${code}`),
					expires_at: new Date(Date.now() + CODE_MINUTES * 60_000)
				})}`;
				return true;
			});
			if (!allowed) return { error: 'terlalu-sering' };
			if (known) await send(email, code);
			return { id };
		},

		/** Token sesi bila kode benar; null bila salah, kedaluwarsa, atau sudah dipakai. */
		async verifyCode(id: string, rawCode: string): Promise<string | null> {
			const code = rawCode.replace(/\s/g, '');
			if (!UUID.test(id) || !/^\d{6}$/.test(code)) return null;
			// Hitung percobaan lebih dulu, dalam satu perintah, supaya tebakan paralel tetap terbatas.
			const [row] = await sql<{ email: string | null; code_hash: string }[]>`
				update login_codes set attempts = attempts + 1
				where id = ${id} and not used and expires_at > now() and attempts < ${MAX_ATTEMPTS}
				returning email, code_hash`;
			if (!row?.email || !admins.includes(row.email)) return null;
			const given = Buffer.from(hash('code', `${id}:${code}`));
			if (!timingSafeEqual(given, Buffer.from(row.code_hash))) return null;

			const token = randomBytes(32).toString('base64url');
			const email = row.email;
			return sql.begin(async (tx) => {
				const used = await tx`update login_codes set used = true where id = ${id} and not used returning id`;
				if (!used.length) return null;
				await tx`insert into sessions ${tx({
					token_hash: hash('session', token),
					email,
					expires_at: new Date(Date.now() + SESSION_DAYS * 86_400_000)
				})}`;
				return token;
			});
		},

		/** Admin yang dihapus dari ADMIN_EMAILS langsung kehilangan akses. */
		async getSession(token: string): Promise<string | null> {
			const [row] = await sql<{ email: string }[]>`
				select email from sessions where token_hash = ${hash('session', token)} and expires_at > now()`;
			return row && admins.includes(row.email) ? row.email : null;
		},

		async logout(token: string): Promise<void> {
			await sql`delete from sessions where token_hash = ${hash('session', token)}`;
		}
	};
}
