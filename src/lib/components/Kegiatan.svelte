<script lang="ts">
	import { waLink } from '#lib/config.ts';
	import { groups, type GroupKey, type RamadhanEvent } from '#lib/events.ts';
	import { toIcs } from '#lib/ics.ts';
	import { statusOf, whenLabel, type Status } from '#lib/schedule.ts';
	import { dayOfMonth, monthShort, wibDate } from '#lib/time.ts';
	import { ui } from '#lib/ui.svelte.ts';
	import Icon from './Icon.svelte';

	let { now, events, phone }: { now: Date | null; events: RamadhanEvent[]; phone: string } = $props();

	const today = $derived(now ? wibDate(now) : null);
	const filters: [GroupKey | 'semua', string][] = [
		['semua', 'Semua'],
		...(Object.entries(groups) as [GroupKey, string][])
	];
	/** Acara yang sudah lewat turun ke bawah, supaya yang masih bisa diikuti tampil dulu. */
	const shown = $derived.by(() => {
		const list = events.filter((e) => ui.group === 'semua' || e.group === ui.group);
		const done = (e: RamadhanEvent) => today !== null && statusOf(e, today) === 'selesai';
		return [...list.filter((e) => !done(e)), ...list.filter(done)];
	});
	const statusText: Record<Status, string> = {
		mendatang: '',
		'hari-ini': 'Hari ini',
		berlangsung: 'Sedang berlangsung',
		selesai: 'Sudah selesai'
	};

	function saveToCalendar(e: RamadhanEvent) {
		const ics = toIcs(e, new Date());
		if (!ics) return;
		const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = `${e.id}-ramadhan-1448h.ics`;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
	}
</script>

<section class="bagian" id="kegiatan">
	<div class="lebar">
		<h2>Kegiatan Ramadhan dan Idulfitri</h2>
		<p class="pengantar">Pilih jenis kegiatan, lalu simpan tanggalnya ke kalender ponsel. Hal yang belum diputuskan panitia diberi tanda kuning.</p>

		<div class="saring" role="group" aria-label="Pilih jenis kegiatan">
			{#each filters as [key, label] (key)}
				<button type="button" aria-pressed={ui.group === key} onclick={() => (ui.group = key)}>{label}</button>
			{/each}
		</div>
		<p class="sr" aria-live="polite">{shown.length} kegiatan ditampilkan</p>

		<ul class="daftar">
			{#each shown as e (e.id)}
				{const status = $derived(today ? statusOf(e, today) : 'mendatang')}
				<li id="acara-{e.id}" class={status}>
					<div class="tgl" aria-hidden="true">
						<strong>{dayOfMonth(e.start)}</strong>
						<span>{monthShort(e.start)}</span>
						{#if e.altDate}
							<small>atau {dayOfMonth(e.altDate)} {monthShort(e.altDate)}</small>
						{:else if e.end !== e.start}
							<small>s.d. {dayOfMonth(e.end)} {monthShort(e.end)}</small>
						{/if}
					</div>
					<div class="rinci">
						<h3>{e.title}</h3>
						{#if statusText[status]}<p class="status">{statusText[status]}</p>{/if}
						<p>{e.summary}</p>
						<ul class="fakta">
							<li><Icon name="kegiatan" /><span>{whenLabel(e)}<br />{e.time}</span></li>
							<li><Icon name="lokasi" /><span>{e.place}</span></li>
							<li><Icon name="warga" /><span>{e.audience}</span></li>
						</ul>
						{#if e.pending && status !== 'selesai'}<p class="tunda">{e.pending}</p>{/if}
						{#if status !== 'selesai' && (!e.altDate || e.contactLabel)}
							<div class="aksi">
								{#if !e.altDate}
									<button type="button" class="tombol garis" onclick={() => saveToCalendar(e)}>
										<Icon name="kegiatan" />Simpan ke kalender<span class="sr">: {e.title}</span>
									</button>
								{/if}
								{#if e.contactLabel}
									<a class="tombol garis" href={waLink(phone, e.contactMessage)} target="_blank" rel="noopener noreferrer">
										<Icon name="pesan" />{e.contactLabel}
									</a>
								{/if}
							</div>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.saring { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1.5rem 0; }
	.saring button {
		min-height: 2.8rem; padding: 0.4rem 1rem; border: 2px solid var(--tautan); border-radius: 0.8rem;
		background: var(--putih); color: var(--tautan); font-weight: 650;
	}
	.saring button:hover { background: #e5ecdf; }
	.saring button[aria-pressed='true'] { background: var(--tautan); color: #fff; }

	.daftar { display: grid; gap: 1rem; align-items: start; }
	.daftar > li {
		display: grid; grid-template-columns: 4.6rem 1fr; gap: 1rem; padding: 1.1rem; border-radius: 1.1rem;
		border: 1px solid var(--garis); background: var(--putih); scroll-margin-top: 5.5rem;
	}
	.daftar > li:target { outline: 3px solid var(--lampu); }
	.daftar > li.hari-ini, .daftar > li.berlangsung { box-shadow: inset 0 0 0 3px var(--lampu); }
	.daftar > li.selesai { background: transparent; box-shadow: inset 0 0 0 1px var(--garis); }
	.tgl {
		align-self: start; display: flex; flex-direction: column; align-items: center; padding: 0.5rem 0.2rem 0.6rem; border-radius: 0.8rem;
		background: var(--malam); color: #fff; text-align: center; line-height: 1.15;
	}
	.selesai .tgl { background: #6d6f92; }
	.tgl strong { font-family: var(--judul); font-size: 2.1rem; line-height: 1.1; }
	.tgl span { font-weight: 650; }
	.tgl small { margin-top: 0.25rem; font-size: 0.8rem; }
	.rinci { min-width: 0; }
	.rinci p { white-space: pre-line; }
	h3 { font-size: 1.35rem; }
	.status { display: inline-block; margin: 0.3rem 0; padding: 0.05rem 0.6rem; border-radius: 0.4rem; background: var(--lampu); color: var(--malam); font-size: 0.9rem; font-weight: 650; }
	.selesai .status { background: #e2e1ee; color: var(--tinta-2); }
	h3 + p:not(.status) { margin-top: 0.3rem; }
	.fakta { display: grid; gap: 0.35rem; margin-top: 0.8rem; }
	.fakta li { display: grid; grid-template-columns: auto 1fr; gap: 0.55rem; color: var(--tinta-2); line-height: 1.4; }
	.tunda { margin-top: 0.8rem; padding: 0.45rem 0.8rem; border-radius: 0.6rem; background: var(--tunda-bg); color: var(--tunda); font-weight: 550; line-height: 1.4; }
	.aksi { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1rem; }
	.aksi .tombol { font-size: 0.95rem; padding-inline: 0.9rem; }
	@media (max-width: 480px) { .daftar > li { grid-template-columns: 1fr; } .tgl { flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 0.1rem 0.45rem; align-self: auto; justify-self: start; padding: 0.2rem 0.9rem; } .tgl small { margin: 0; font-size: 1rem; } }
	@media (min-width: 960px) { .daftar { grid-template-columns: 1fr 1fr; } }
</style>
