import { fail, redirect } from '@sveltejs/kit';
import { admin } from '#lib/server/app.ts';
import { CODE_MINUTES, SESSION_DAYS } from '#lib/server/auth.ts';
import { LOGIN_COOKIE, SESSION_COOKIE } from '#lib/server/session.ts';

/** Lama balasan disamakan, supaya waktu kirim email tidak membocorkan alamat yang terdaftar. */
const MIN_REPLY_MS = 3000;

export function load({ locals, cookies }) {
	if (locals.admin) redirect(303, '/admin');
	return { ready: admin !== null, waiting: !!cookies.get(LOGIN_COOKIE) };
}

export const actions = {
	kirim: async ({ request, cookies, getClientAddress }) => {
		if (!admin) return fail(503, { message: 'Login admin belum disiapkan di server.' });
		const email = String((await request.formData()).get('email') ?? '').trim();
		if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
			return fail(400, { message: 'Tulis alamat email yang lengkap, misalnya nama@gmail.com.' });

		const pause = new Promise((r) => setTimeout(r, MIN_REPLY_MS));
		const result = await admin.auth.requestCode(email, getClientAddress()).catch((e) => {
			// Tidak ditampilkan ke pengunjung karena hanya terjadi pada email terdaftar.
			console.error('Kode masuk gagal dikirim:', e instanceof Error ? e.message : 'galat tak dikenal');
			return { id: crypto.randomUUID() };
		});
		await pause;
		if ('error' in result)
			return fail(429, { message: 'Terlalu sering meminta kode. Tunggu 1 menit, lalu coba lagi. Bila masih ditolak, coba lagi nanti.' });
		cookies.set(LOGIN_COOKIE, result.id, { path: '/admin/masuk', maxAge: CODE_MINUTES * 60, sameSite: 'strict', httpOnly: true });
		redirect(303, '/admin/masuk');
	},
	periksa: async ({ request, cookies }) => {
		if (!admin) return fail(503, { message: 'Login admin belum disiapkan di server.' });
		const code = String((await request.formData()).get('kode') ?? '');
		const token = await admin.auth.verifyCode(cookies.get(LOGIN_COOKIE) ?? '', code);
		if (!token)
			return fail(400, { message: 'Kode salah atau sudah tidak berlaku. Periksa lagi, atau minta kode baru.' });
		cookies.delete(LOGIN_COOKIE, { path: '/admin/masuk' });
		cookies.set(SESSION_COOKIE, token, { path: '/admin', maxAge: SESSION_DAYS * 86_400, sameSite: 'lax', httpOnly: true });
		redirect(303, '/admin');
	},
	ulang: ({ cookies }) => {
		cookies.delete(LOGIN_COOKIE, { path: '/admin/masuk' });
		redirect(303, '/admin/masuk');
	}
};
