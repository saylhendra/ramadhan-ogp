import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (v: string | undefined) => v?.trim() || undefined;

/**
 * Semuanya opsional saat start, supaya halaman warga tetap tampil bila admin belum disiapkan.
 * Halaman admin menolak masuk sampai semuanya terisi.
 */
export const variables = defineEnvVars({
	
	DATABASE_URL: { schema: optional, description: 'Alamat PostgreSQL' },
	AUTH_SECRET: {
		description: 'Kunci HMAC untuk kode masuk dan sesi, minimal 32 karakter',
		schema: (v) => {
			const s = optional(v);
			if (s && s.length < 32) throw new Error('AUTH_SECRET minimal 32 karakter');
			return s;
		}
	},
	ADMIN_EMAILS: {
		description: 'Email admin, dipisah koma',
		schema: (v) => (v ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
	},
	SMTP_USER: { schema: optional, description: 'Akun Gmail pengirim' },
	SMTP_PASS: { schema: optional, description: 'App Password akun pengirim' },
	SMTP_HOST: { schema: (v) => optional(v) ?? 'smtp.gmail.com' },
	SMTP_PORT: { schema: (v) => Number(optional(v) ?? 465) }
});
