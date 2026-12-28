<script lang="ts">
	import { onMount } from 'svelte';
	import AksiAcara from '#lib/components/AksiAcara.svelte';
	import Bagikan from '#lib/components/Bagikan.svelte';
	import Header from '#lib/components/Header.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { mapUrl } from '#lib/config.ts';
	import { groups } from '#lib/events.ts';
	import { statusOf, statusText, whenLabel } from '#lib/schedule.ts';
	import { wibDate, type IsoDate } from '#lib/time.ts';
	import { ui } from '#lib/ui.svelte.ts';

	let { data } = $props();
	const e = $derived(data.event);

	/** null di server: halaman disimpan di cache, jadi status acara baru muncul di perangkat pengunjung. */
	let today = $state<IsoDate | null>(null);
	onMount(() => {
		const tick = () => (today = wibDate(new Date()));
		tick();
		const id = setInterval(tick, 60_000);
		return () => clearInterval(id);
	});
	const status = $derived(today ? statusOf(e, today) : 'mendatang');

	/** Pastikan kartu acara ini tampil di daftar saat pengunjung kembali. */
	function showInList() {
		if (ui.group !== e.group) ui.group = 'semua';
	}
</script>

<div class="ramadhan">
	<Header home="/" />
	{#if data.notice}<p class="pengumuman jangan-cetak"><strong>Pengumuman:</strong> {data.notice}</p>{/if}
	<main id="isi" tabindex="-1">
		<div class="kepala gelap">
			<div class="lebar">
				<a class="kembali jangan-cetak" href="/#acara-{e.id}" onclick={showInList}><span aria-hidden="true">←</span> Semua kegiatan</a>
				<p class="jenis">{groups[e.group]}</p>
				<h1>{e.title}</h1>
				<p class="kapan">{whenLabel(e)}</p>
				{#if e.altDate || statusText[status]}
					<p class="tanda">
						{#if statusText[status]}<span class="status">{statusText[status]}</span>{/if}
						{#if e.altDate && status !== 'selesai'}<span class="lencana">Tanggal belum pasti</span>{/if}
					</p>
				{/if}
			</div>
		</div>

		<div class="lebar tata">
			<div class="rinci">
				<h2>Tentang kegiatan</h2>
				<p class="ringkasan">{e.summary}</p>
				{#if e.detail}<p class="lengkap">{e.detail}</p>{/if}
				{#if e.pending && status !== 'selesai'}
					<div class="tunda">
						<h3>Belum diputuskan panitia</h3>
						<p>{e.pending}</p>
					</div>
				{/if}
			</div>

			<div class="info">
				<dl>
					<div><dt><Icon name="kegiatan" />Tanggal</dt><dd>{whenLabel(e)}</dd></div>
					<div><dt><Icon name="imsakiyah" />Waktu</dt><dd>{e.time}</dd></div>
					<div><dt><Icon name="lokasi" />Tempat</dt><dd>{e.place}</dd></div>
					<div><dt><Icon name="warga" />Untuk siapa</dt><dd>{e.audience}</dd></div>
				</dl>
				<div class="aksi jangan-cetak">
					{#if status !== 'selesai'}<AksiAcara event={e} phone={data.phone} />{/if}
					<a class="tombol garis" href={mapUrl} target="_blank" rel="noopener noreferrer"><Icon name="lokasi" />Peta ke masjid</a>
					{#key e.id}<Bagikan title={e.title} text="{e.title}: {whenLabel(e)}. {e.time}." label="Bagikan kegiatan ini" />{/key}
				</div>
			</div>
		</div>

		{#if data.others.length}
			<section class="lebar lain jangan-cetak">
				<h2>Kegiatan sejenis</h2>
				<ul>
					{#each data.others as o (o.id)}
						{const s = $derived(today ? statusOf(o, today) : 'mendatang')}
						<li>
							<a href="/kegiatan/{o.id}">
								<strong>{o.title}</strong>
								<span>{whenLabel(o)}</span>
								{#if s === 'selesai'}<span>{statusText[s]}</span>
								{:else if o.altDate}<span class="lencana">Tanggal belum pasti</span>{/if}
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	</main>
</div>

<style>
	main:focus { outline: none; }
	.kepala { padding-block: 1rem clamp(1.8rem, 5vw, 3.2rem); background: var(--malam); color: #fff9eb; }
	.kembali { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.75rem; color: #f2d397; font-weight: 650; }
	.jenis { margin-top: 0.8rem; color: #d5d6ee; font-weight: 650; }
	h1 { margin-top: 0.2rem; font-size: clamp(1.9rem, 1.3rem + 3vw, 3.2rem); font-weight: 600; }
	.kapan { margin-top: 0.7rem; font-size: 1.15rem; }
	.tanda { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.8rem; }
	.status { padding: 0.1rem 0.6rem; border-radius: 0.4rem; background: var(--lampu); color: var(--malam); font-size: 0.88rem; font-weight: 650; }

	.tata { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2rem clamp(2rem, 5vw, 4rem); padding-block: clamp(1.8rem, 5vw, 3.5rem); }
	.rinci { max-width: 40rem; }
	h2 { font-size: clamp(1.4rem, 1.1rem + 1.2vw, 1.9rem); }
	.ringkasan { margin-top: 0.7rem; font-size: 1.1rem; white-space: pre-line; }
	.lengkap { margin-top: 1rem; white-space: pre-line; }
	.tunda { margin-top: 1.4rem; padding: 0.9rem 1.1rem; border-radius: 0.8rem; background: var(--tunda-bg); color: var(--tunda); }
	.tunda h3 { font-size: 1.1rem; }
	.tunda p { margin-top: 0.25rem; white-space: pre-line; }

	.info { align-self: start; padding: clamp(1.1rem, 3vw, 1.6rem); border: 1px solid var(--garis); border-radius: 1.1rem; background: var(--putih); }
	dl { display: grid; gap: 1rem; }
	dt { display: flex; align-items: center; gap: 0.5rem; color: var(--tinta-2); font-size: 0.92rem; }
	dd { margin-top: 0.1rem; font-weight: 600; line-height: 1.4; }
	.aksi { display: grid; gap: 0.6rem; margin-top: 1.4rem; }

	.lain { padding-bottom: clamp(2.5rem, 6vw, 4.5rem); }
	.lain ul { display: grid; gap: 0.8rem; margin-top: 1rem; }
	.lain a {
		display: flex; flex-direction: column; align-items: flex-start; gap: 0.25rem; height: 100%; padding: 1rem 1.1rem;
		border: 1px solid var(--garis); border-radius: 1rem; background: var(--putih); color: var(--tinta-2); text-decoration: none;
	}
	.lain a:hover { border-color: var(--tautan); }
	.lain strong { color: var(--tautan); font-size: 1.1rem; line-height: 1.3; text-decoration: underline; text-underline-offset: 0.2em; }

	@media (min-width: 720px) { .lain ul { grid-template-columns: repeat(3, 1fr); } }
	@media (min-width: 860px) { .tata { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); } }
	@media print { .kepala { background: none; color: #000; } .jenis { color: #000; } }
</style>
