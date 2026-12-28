import { error } from '@sveltejs/kit';
import { admin } from './app.ts';

export const SESSION_COOKIE = 'sesi_admin';
export const LOGIN_COOKIE = 'permintaan_kode';

/** Lapis kedua setelah hooks: setiap aksi memastikan sendiri siapa pelakunya. */
export function requireAdmin(locals: App.Locals) {
	if (!admin || !locals.admin) error(401, 'Silakan masuk lebih dulu.');
	return { ...admin, email: locals.admin };
}
