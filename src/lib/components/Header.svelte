<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import Icon, { type IconName } from './Icon.svelte';

	/** Awalan tautan ke bagian halaman utama: '' di halaman utama, '/' di halaman lain. */
	let { home = '' }: { home?: '' | '/' } = $props();

	const links: { href: string; label: string; icon: IconName }[] = [
		{ href: '#hari-ini', label: 'Hari ini', icon: 'hari' },
		{ href: '#kegiatan', label: 'Kegiatan', icon: 'kegiatan' },
		{ href: '#imsakiyah', label: 'Imsakiyah', icon: 'imsakiyah' },
		{ href: '#infak', label: 'Infak', icon: 'infak' },
		{ href: '#lokasi', label: 'Lokasi', icon: 'lokasi' }
	];

	let size = $state(0);
	onMount(() => {
		size = Number(document.documentElement.dataset.teks ?? 0);
	});

	function cycle() {
		size = (size + 1) % 3;
		if (size) document.documentElement.dataset.teks = String(size);
		else delete document.documentElement.dataset.teks;
		try {
			localStorage.setItem('ukuran-teks', String(size));
		} catch {
			// Penyimpanan diblokir: ukuran tetap berlaku untuk kunjungan ini.
		}
	}
</script>

<a class="lompat" href="#isi">Langsung ke isi</a>

<header class="gelap jangan-cetak">
	<div class="lebar">
		<a class="merek" href="{home}#atas">
			<img src={asset('logo-dkm.png')} alt="" width="48" height="48" />
			<span>Ramadhan <span class="nw">OGP & Chiba</span></span>
		</a>
		<nav class="atas" aria-label="Menu utama">
			{#each links as l (l.href)}<a href="{home}{l.href}">{l.label}</a>{/each}
		</nav>
		<button type="button" class="teks" onclick={cycle}>
			<span aria-hidden="true">Aa</span>
			{size === 2 ? 'Teks normal' : 'Perbesar teks'}
		</button>
	</div>
</header>

<nav class="bawah gelap jangan-cetak" aria-label="Menu cepat">
	{#each links.slice(0, 4) as l (l.href)}
		<a href="{home}{l.href}"><Icon name={l.icon} />{l.label}</a>
	{/each}
</nav>

<style>
	.lompat {
		position: fixed; top: 0.5rem; left: 0.5rem; z-index: 30;
		padding: 0.7rem 1rem; border-radius: 0.6rem; background: var(--lampu); color: var(--malam); font-weight: 650;
		transform: translateY(-200%);
	}
	.lompat:focus { transform: none; }
	header { background: var(--malam); color: #fff9eb; border-bottom: 1px solid #393950; }
	header .lebar { display: flex; align-items: center; gap: min(1rem, 3vw); min-height: 4.2rem; padding-block: 0.4rem; }
	.merek {
		display: flex; align-items: center; gap: 0.6rem; margin-right: auto; color: inherit; text-decoration: none;
		font-family: var(--judul); font-weight: 600; font-size: min(1.05rem, 5vw); line-height: 1.15; word-spacing: normal; min-width: 0;
	}
	.merek img { width: min(2.6rem, 13vw); height: auto; border-radius: 50%; background: #fff; }
	.nw { white-space: nowrap; }
	.atas { display: none; }
	.teks {
		display: inline-flex; align-items: center; gap: 0.45rem; min-height: 2.75rem; padding: 0.3rem min(0.8rem, 3vw); flex: none; width: min-content; overflow-wrap: normal;
		background: transparent; border: 1px solid #71718e; border-radius: 0.7rem;
		font-size: min(0.88rem, 4.2vw); font-weight: 600; line-height: 1.1; text-align: left;
	}
	.teks span { font-family: var(--judul); font-size: 1.15rem; color: #f2d397; }
	.teks:hover { background: #30304d; }
	.bawah {
		position: fixed; inset: auto 0 0; z-index: 20; display: grid; grid-template-columns: repeat(4, 1fr);
		padding-bottom: env(safe-area-inset-bottom); background: var(--malam); border-top: 1px solid rgb(255 255 255 / 0.18);
	}
	.bawah a {
		display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.1rem; min-height: 3.8rem;
		color: #fff; text-decoration: none; font-size: clamp(0.7rem, 3.6vw, 0.85rem); font-weight: 600;
	}
	.bawah a:active { background: var(--malam-2); }
	@media (min-width: 560px) { .teks { width: auto; } }
	@media (min-width: 960px) {
		header { position: sticky; top: 0; z-index: 20; }
		.bawah { display: none; }
		.atas { display: flex; gap: 0.1rem; }
		.atas a { display: flex; align-items: center; min-height: 2.75rem; padding: 0 0.7rem; border-radius: 0.6rem; color: inherit; text-decoration: none; font-weight: 600; }
		.atas a:hover { background: #30304d; }
	}
</style>
