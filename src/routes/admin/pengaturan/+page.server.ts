import { error, fail } from '@sveltejs/kit';
import { mailer } from '#lib/server/app.ts';
import { getSettings, updateSettings } from '#lib/server/repo.ts';
import { requireAdmin } from '#lib/server/session.ts';
import { parseSettings, type Errors } from '#lib/validate.ts';

export async function load({ locals }) {
	const { sql } = requireAdmin(locals);
	const row = await getSettings(sql);
	if (!row) error(503, 'Tabel pengaturan kosong. Jalankan npm run db:migrate.');
	return { settings: row.data, version: row.version };
}

export const actions = {
	default: async ({ request, locals }) => {
		const { sql, email, emails } = requireAdmin(locals);
		const form = await request.formData();
		const parsed = parseSettings(form);
		if (!parsed.ok)
			return fail(400, {
				saved: false,
				errors: parsed.errors as Errors,
				message: 'Belum tersimpan. Periksa isian yang ditandai merah.'
			});

		const { result, before } = await updateSettings(sql, email, Number(form.get('version')) || 0, parsed.value);
		if (result === 'bentrok' || !before)
			return fail(409, {
				saved: false,
				errors: {} as Errors,
				message: 'Pengaturan baru saja diubah admin lain, jadi perubahan Anda belum disimpan. Muat ulang halaman, lalu ulangi.'
			});

		const notes = ['Perubahan disimpan. Halaman warga menyesuaikan dalam sekitar 1 menit.'];
		const a = before.donation;
		const b = parsed.value.donation;
		if (a.accountNumber !== b.accountNumber || a.accountName !== b.accountName || a.bank !== b.bank) {
			// Rekening adalah sasaran penipuan: semua admin harus tahu bila berubah.
			const sent = await mailer
				?.sendBankChanged(emails, email, a.accountNumber.slice(-4), b.accountNumber.slice(-4))
				.then(() => true)
				.catch((e) => {
					console.error('Pemberitahuan rekening gagal dikirim:', e instanceof Error ? e.message : 'galat tak dikenal');
					return false;
				});
			notes.push(
				sent
					? 'Semua admin sudah diberi tahu lewat email bahwa rekening berubah.'
					: 'Rekening berubah, tetapi email pemberitahuan gagal terkirim. Beri tahu admin lain sendiri.'
			);
		}
		if (before.ramadhan.start !== parsed.value.ramadhan.start || before.ramadhan.days !== parsed.value.ramadhan.days)
			notes.push('Tanggal Ramadhan berubah. Sesuaikan juga tanggal Tarawih, Takjil, I’tikaf, dan Shalat Idulfitri di daftar kegiatan.');
		return { saved: true, errors: {} as Errors, message: notes.join(' ') };
	}
};
