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
	import { createSchedule } from '#lib/schedule.ts';

	let { data } = $props();
	const settings = $derived(data.content.settings);
	const schedule = $derived(createSchedule(data.content));

	/** null di server: halaman disimpan di cache, jadi isi yang bergantung waktu baru muncul di perangkat pengunjung. */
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
	<link rel="canonical" href={site.url + '/'} />
		<meta property="og:url" content={site.url + '/'} />
		<meta property="og:image" content={site.url + '/berbagi.jpg'} />
</svelte:head>

<div class="ramadhan">
{#if preview}<p class="pratinjau jangan-cetak">Mode pratinjau: tanggal di halaman ini bukan waktu sebenarnya.</p>{/if}
<Header />
{#if settings.notice}<p class="pengumuman jangan-cetak"><strong>Pengumuman:</strong> {settings.notice}</p>{/if}
<main id="isi" tabindex="-1">
	<div class="jangan-cetak">
		<Hero {now} {settings} {schedule} />
		<Lampu {now} {schedule} />
		<Kegiatan {now} events={data.content.events} phone={settings.phone} />
	</div>
	<Imsakiyah {now} {settings} {schedule} />
	<div class="jangan-cetak">
		<Infak {settings} />
		<Galeri />
		<Lokasi {settings} />
	</div>
</main>
</div>

<style>
	.ramadhan {
		--malam: #133f34;
		--malam-2: #205246;
		--tinta: #173e33;
		--tinta-2: #4c6057;
		--kertas: #f7f6ee;
		--garis: #d8d9c9;
		--tautan: #235d49;
		--lampu: #efd198;
		--judul: Georgia, 'Times New Roman', serif;
		background: var(--kertas);
		color: var(--tinta);
		line-height: 1.6;
	}
	.ramadhan :global(:is(h1,h2,h3)) { word-spacing: normal; }
	.ramadhan :global(:is(h2,h3)) { letter-spacing: -.025em; }
	.ramadhan :global(.tombol) { border-radius: .55rem; }
	main:focus { outline: none; }
	.pengumuman { padding: 0.7rem var(--tepi); background: var(--lampu); color: var(--malam); text-align: center; }
	.pratinjau { padding: 0.5rem 1rem; background: var(--tunda-bg); color: var(--tunda); text-align: center; font-weight: 600; }
</style>
