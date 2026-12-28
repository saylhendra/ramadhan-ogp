import { error } from '@sveltejs/kit';
import { related } from '#lib/schedule.ts';
import { loadContent } from '#lib/server/app.ts';

export async function load({ params, setHeaders }) {
	const { content, fresh } = await loadContent();
	const event = content.events.find((e) => e.id === params.id);
	if (!event) {
		// Saat database mati, isi cadangan belum tentu memuat kegiatan baru dari admin.
		if (!fresh) error(503, 'Kegiatan belum bisa dimuat.');
		error(404, 'Kegiatan ini tidak ada atau sudah dihapus panitia.');
	}
	setHeaders({
		'cache-control': fresh ? 'public, max-age=0, s-maxage=30, stale-while-revalidate=300' : 'no-store'
	});
	const { notice, phone } = content.settings;
	return { event, others: related(content.events, event), notice, phone };
}
