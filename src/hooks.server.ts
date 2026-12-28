import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { admin } from '#lib/server/app.ts';
import { SESSION_COOKIE } from '#lib/server/session.ts';

const LOGIN = '/admin/masuk';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.admin = null;
	const route = event.route.id;
	const isAdmin = route === '/admin' || route?.startsWith('/admin/');

	if (isAdmin) {
		const token = event.cookies.get(SESSION_COOKIE);
		if (admin && token) event.locals.admin = await admin.auth.getSession(token);
		// Satu gerbang untuk semua halaman, data, dan aksi admin.
		if (!event.locals.admin && route !== LOGIN) redirect(303, LOGIN);
	}

	const response = await resolve(event);
	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('x-frame-options', 'DENY');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
	if (isAdmin) {
		response.headers.set('cache-control', 'no-store');
		response.headers.set('x-robots-tag', 'noindex, nofollow');
	}
	return response;
};
