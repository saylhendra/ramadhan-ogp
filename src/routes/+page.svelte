<script lang="ts">
	import { onMount } from 'svelte';
	import { site } from '#lib/config.ts';
	import Galeri from '#lib/components/Galeri.svelte';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Imsakiyah from '#lib/components/Imsakiyah.svelte';
	import Infak from '#lib/components/Infak.svelte';
	import Kegiatan from '#lib/components/Kegiatan.svelte';
	import Lampu from '#lib/components/Lampu.svelte';
	import Lokasi from '#lib/components/Lokasi.svelte';

	/** null saat prerender: isi yang bergantung waktu baru muncul di perangkat pengunjung. */
	let now = $state<Date | null>(null);
	let preview = $state(false);

	onMount(() => {
		// Pratinjau tanggal lain untuk panitia: ?waktu=2027-02-20T17:30 (WIB)
		const raw = new URLSearchParams(location.search).get('waktu');
		const at = raw && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(raw) ? Date.parse(raw + ':00+07:00') : NaN;
		preview = !Number.isNaN(at);
		const shift = preview ? at - Date.now() : 0;
		const tick = () => (now = new Date(Date.now() + shift));
		tick();
		const id = setInterval(tick, 1000);
		return () => clearInterval(id);
	});
</script>

<svelte:head>
	<title>{site.title}</title>
	<meta name="description" content={site.description} />
	<meta property="og:type" content="website" />
	<meta property="og:locale" content="id_ID" />
	<meta property="og:title" content={site.title} />
	<meta property="og:description" content={site.description} />
	{#if site.url}
		<link rel="canonical" href={site.url + '/'} />
		<meta property="og:url" content={site.url + '/'} />
		<meta property="og:image" content={site.url + '/foto/gerbang.webp'} />
	{/if}
</svelte:head>

{#if preview}<p class="pratinjau jangan-cetak">Mode pratinjau: tanggal di halaman ini bukan waktu sebenarnya.</p>{/if}
<Header />
<main id="isi" tabindex="-1">
	<div class="jangan-cetak">
		<Hero {now} />
		<Lampu {now} />
		<Kegiatan {now} />
	</div>
	<Imsakiyah {now} />
	<div class="jangan-cetak">
		<Infak />
		<Galeri />
		<Lokasi />
	</div>
</main>

<style>
	main:focus { outline: none; }
	.pratinjau { padding: 0.5rem 1rem; background: var(--tunda-bg); color: var(--tunda); text-align: center; font-weight: 600; }
</style>
