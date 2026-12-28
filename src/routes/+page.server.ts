import { loadContent } from '#lib/server/app.ts';

export async function load({ setHeaders }) {
	const { content, fresh } = await loadContent();
	setHeaders({
		// CDN menyimpan 30 detik, jadi lonjakan pengunjung tidak membebani database.
		'cache-control': fresh ? 'public, max-age=0, s-maxage=30, stale-while-revalidate=300' : 'no-store'
	});
	return { content };
}
