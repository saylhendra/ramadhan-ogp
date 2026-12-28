<script lang="ts">
	import { page } from '$app/state';
	import { asset } from '$app/paths';

	let { data, children } = $props();
	const tabs = [
		{ href: '/admin', label: 'Kegiatan' },
		{ href: '/admin/pengaturan', label: 'Pengaturan' }
	];
	const current = $derived(page.url.pathname.startsWith('/admin/pengaturan') ? '/admin/pengaturan' : '/admin');
</script>

<svelte:head>
	<title>Admin Ramadhan OGP & Chiba</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<header class="gelap">
	<div class="lebar">
		<a class="merek" href="/admin"><img src={asset('logo-dkm.png')} alt="" width="40" height="40" />Admin Ramadhan</a>
		{#if data.admin}
			<nav aria-label="Menu admin">
				{#each tabs as t (t.href)}<a href={t.href} aria-current={current === t.href ? 'page' : undefined}>{t.label}</a>{/each}
				<a href="/" target="_blank">Lihat situs</a>
			</nav>
			<form method="POST" action="/admin?/keluar">
				<span>{data.admin}</span>
				<button type="submit">Keluar</button>
			</form>
		{/if}
	</div>
</header>
<main class="lebar">{@render children()}</main>

<style>
	header { background: var(--malam); color: #fff; }
	header .lebar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.3rem 1.5rem; padding-block: 0.6rem; }
	.merek { display: flex; align-items: center; gap: 0.6rem; min-height: 2.75rem; color: #fff; text-decoration: none; font-family: var(--judul); font-size: 1.1rem; word-spacing: 0.12em; }
	.merek img { border-radius: 50%; background: #fff; }
	nav { display: flex; flex-wrap: wrap; gap: 0.2rem; margin-right: auto; }
	nav a { display: flex; align-items: center; min-height: 2.75rem; padding: 0 0.8rem; border-radius: 0.6rem; color: #fff; text-decoration: none; font-weight: 600; }
	nav a:hover { background: rgb(255 255 255 / 0.12); }
	nav a[aria-current] { background: var(--lampu); color: var(--malam); }
	form { display: flex; align-items: center; gap: 0.8rem; font-size: 0.9rem; min-width: 0; overflow-wrap: anywhere; }
	button { min-height: 2.75rem; padding: 0 0.9rem; border: 1.5px solid rgb(255 255 255 / 0.5); border-radius: 0.6rem; background: none; font-weight: 600; }
	main { padding-block: 2rem 4rem; }
	@media (max-width: 639px) {
		header form { order: 1; }
		header form span { display: none; }
		.merek { margin-right: auto; }
		nav { order: 2; width: 100%; }
		nav a { padding: 0 0.6rem; font-size: 0.95rem; }
	}

	/* Gaya formulir bersama untuk semua halaman admin */
	main :global {
		h1 { font-size: 2rem; }
		.kartu { padding: clamp(1rem, 3vw, 1.6rem); border-radius: 1rem; background: var(--putih); }
		.isian { display: grid; gap: 0.25rem; min-width: 0; align-content: start; }
		.isian > label, .isian > .nama { font-weight: 650; }
		.isian small { font-size: 0.9rem; color: var(--tinta-2); line-height: 1.4; }
		input:not([type='checkbox']), select, textarea {
			width: 100%; min-height: 3rem; padding: 0.55rem 0.8rem; border: 2px solid #8b8cab; border-radius: 0.6rem;
			background: #fff; color: var(--tinta); font: inherit;
		}
		textarea { min-height: 6rem; resize: vertical; }
		[aria-invalid='true'] { border-color: #b3261e !important; }
		.galat { color: #b3261e; font-weight: 600; font-size: 0.95rem; }
		.centang { display: flex; align-items: center; gap: 0.7rem; min-height: 2.75rem; font-weight: 600; }
		.centang input { width: 1.4rem; height: 1.4rem; accent-color: var(--tautan); }
		.dua { display: grid; gap: 1rem; }
		@media (min-width: 640px) { .dua { grid-template-columns: 1fr 1fr; } }
		.pesan { margin-block: 1rem; padding: 0.8rem 1rem; border-radius: 0.7rem; font-weight: 600; background: var(--tunda-bg); color: var(--tunda); }
		.pesan.baik { background: #e3e5fb; color: #262a7a; }
		.pesan.salah { background: #fde7e5; color: #8c1d18; }
	}
</style>
