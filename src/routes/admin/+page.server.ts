import { redirect } from '@sveltejs/kit';
import { listEvents, recentHistory } from '#lib/server/repo.ts';
import { requireAdmin, SESSION_COOKIE } from '#lib/server/session.ts';

export async function load({ locals }) {
	const { sql } = requireAdmin(locals);
	const [events, history] = await Promise.all([listEvents(sql), recentHistory(sql)]);
	return { events: [...events], history: [...history] };
}

export const actions = {
	keluar: async ({ locals, cookies }) => {
		const { auth } = requireAdmin(locals);
		const token = cookies.get(SESSION_COOKIE);
		if (token) await auth.logout(token);
		cookies.delete(SESSION_COOKIE, { path: '/admin' });
		redirect(303, '/admin/masuk');
	}
};
