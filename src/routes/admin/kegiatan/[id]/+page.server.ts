import { error, fail, redirect } from '@sveltejs/kit';
import type { StoredEvent } from '#lib/server/repo.ts';
import { createEvent, deleteEvent, getEvent, updateEvent } from '#lib/server/repo.ts';
import { requireAdmin } from '#lib/server/session.ts';
import { parseEvent, type Errors } from '#lib/validate.ts';

const NEW = 'baru';
const CONFLICT =
	'Kegiatan ini baru saja diubah atau dihapus admin lain, jadi perubahan Anda belum disimpan. Muat ulang halaman untuk melihat isi terbaru.';

type Editable = Omit<StoredEvent, 'updatedAt' | 'updatedBy' | 'group'> & { group: string };
const blank: Editable = {
	id: '', title: '', group: '', summary: '', detail: '', start: '', end: '', altDate: '', time: '', startTime: '', endTime: '',
	place: '', audience: '', pending: '', contactLabel: '', contactMessage: '', published: true, version: 0
};

export async function load({ params, locals }) {
	const { sql } = requireAdmin(locals);
	if (params.id === NEW) return { isNew: true, event: blank };
	const found = await getEvent(sql, params.id);
	if (!found) error(404, 'Kegiatan tidak ditemukan. Mungkin sudah dihapus admin lain.');
	const { updatedAt: _a, updatedBy: _b, ...event } = found;
	return { isNew: false, event: event as Editable };
}

const invalid = (status: number, message: string, form: FormData | null, errors: Errors = {}) =>
	fail(status, {
		message,
		errors,
		values: form ? (Object.fromEntries([...form].filter(([, v]) => typeof v === 'string')) as Record<string, string>) : null
	});

export const actions = {
	simpan: async ({ request, params, locals }) => {
		const { sql, email } = requireAdmin(locals);
		const form = await request.formData();
		const parsed = parseEvent(form);
		if (!parsed.ok) return invalid(400, 'Belum tersimpan. Periksa isian yang ditandai merah.', form, parsed.errors);
		if (params.id === NEW) {
			await createEvent(sql, email, parsed.value);
			redirect(303, '/admin?pesan=tambah');
		}
		const result = await updateEvent(sql, email, params.id, Number(form.get('version')) || 0, parsed.value);
		if (result === 'bentrok') return invalid(409, CONFLICT, form);
		redirect(303, '/admin?pesan=ubah');
	},
	hapus: async ({ request, params, locals }) => {
		const { sql, email } = requireAdmin(locals);
		const version = Number((await request.formData()).get('version')) || 0;
		if ((await deleteEvent(sql, email, params.id, version)) === 'bentrok') return invalid(409, CONFLICT, null);
		redirect(303, '/admin?pesan=hapus');
	}
};
