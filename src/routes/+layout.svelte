<script lang="ts">
	import { page } from '$app/state';
	import { site } from '#lib/config.ts';
	import type { RamadhanEvent } from '#lib/events.ts';
	import { whenLabel } from '#lib/schedule.ts';
	import '../app.css';

	let { children } = $props();
	const image = site.url + '/berbagi.jpg';
	const imageAlt = 'Suasana Ramadhan di Orchid Green Park';
	const canonical = $derived(site.url + page.url.pathname);
	const preview = $derived.by(() => {
		if (page.error) {
			return {
				title: page.status === 404 ? 'Halaman tidak ditemukan' : 'Halaman belum bisa dibuka',
				description: 'Kembali ke halaman utama untuk melihat jadwal dan kegiatan Ramadhan.'
			};
		}
		switch (page.route.id) {
			case '/kegiatan/[id]': {
				const e = page.data.event as RamadhanEvent;
				return { title: e.title, description: `${whenLabel(e)}. ${e.time}. ${e.summary}` };
			}
			case '/admin/masuk':
				return { title: 'Masuk panitia', description: 'Halaman masuk panitia Ramadhan OGP dan Chiba.' };
			case '/admin':
				return { title: 'Daftar kegiatan panitia', description: 'Pengelolaan kegiatan Ramadhan dan Idulfitri oleh panitia.' };
			case '/admin/pengaturan':
				return { title: 'Pengaturan Ramadhan', description: 'Pengaturan informasi Ramadhan untuk warga OGP dan Chiba.' };
			case '/admin/kegiatan/[id]':
				return {
					title: page.params.id === 'baru' ? 'Tambah kegiatan' : 'Edit kegiatan',
					description: 'Formulir panitia untuk mengelola informasi kegiatan Ramadhan.'
				};
			default:
				return site;
		}
	});
	const title = $derived(preview === site ? site.title : preview.title + ' · ' + site.title);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={preview.description} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:locale" content="id_ID" />
	<meta property="og:site_name" content={site.title} />
	<meta property="og:url" content={canonical} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={preview.description} />
	<meta property="og:image" content={image} />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content="808" />
	<meta property="og:image:height" content="373" />
	<meta property="og:image:alt" content={imageAlt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={preview.description} />
	<meta name="twitter:image" content={image} />
	<meta name="twitter:image:alt" content={imageAlt} />
</svelte:head>

{@render children()}
