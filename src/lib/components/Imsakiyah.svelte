<script lang="ts">
	import { coords } from '#lib/config.ts';
	import type { Settings } from '#lib/content.ts';
	import { LABEL, prayerTimes, type PrayerKey } from '#lib/prayer.ts';
	import type { Schedule } from '#lib/schedule.ts';
	import { dayOfMonth, formatClock, monthShort, weekday, wibDate } from '#lib/time.ts';
	import Icon from './Icon.svelte';

	let { now, settings, schedule }: { now: Date | null; settings: Settings; schedule: Schedule } = $props();
	const today = $derived(now ? wibDate(now) : null);
	const keys = Object.keys(LABEL) as PrayerKey[];
	const rows = $derived(
		Array.from({ length: schedule.days }, (_, i) => {
			const date = schedule.dateOfDay(i + 1);
			return { n: i + 1, date, times: prayerTimes(date, coords.lat, coords.lng) };
		})
	);
</script>

<section class="bagian" id="imsakiyah">
	<div class="lebar">
		<div class="kepala">
			<div>
				<h2>Jadwal imsakiyah 1448 H, Depok</h2>
				<p class="pengantar">
					Jadwal Kemenag RI untuk Kota Depok, dalam WIB.
					{#if !settings.ramadhan.isbatConfirmed}Tanggal 1 Ramadhan menunggu sidang isbat.{/if}
					Bila berbeda dengan pengumuman masjid, ikuti pengumuman masjid.
				</p>
			</div>
			<button type="button" class="tombol garis jangan-cetak" onclick={() => window.print()}>
				<Icon name="cetak" />Cetak jadwal
			</button>
		</div>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="gulung" role="region" aria-label="Tabel jadwal imsakiyah" tabindex="0">
			<table>
				<thead>
					<tr>
						<th scope="col">Hari</th>
						{#each keys as k (k)}<th scope="col" class={k}>{LABEL[k]}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each rows as r (r.n)}
						<tr class={{ kini: r.date === today }}>
							<th scope="row"><div>
								<b>{r.n}</b>
								<span>{weekday(r.date)} <br />{dayOfMonth(r.date)} {monthShort(r.date)}</span>
							</div></th>
							{#each keys as k (k)}<td class={k}>{formatClock(r.times[k])}</td>{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="kecil jangan-cetak">Di layar kecil hanya tampil waktu utama. Waktu lengkap ada pada lampu harian dan versi cetak.</p>
		<p class="hanya-cetak">{settings.theme}. {settings.mosque}, {settings.address}</p>
	</div>
</section>

<style>
	section { background: var(--putih); }
	.kepala { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 1rem 2rem; margin-bottom: 1.4rem; }
	.gulung { overflow-x: auto; border-radius: 1rem; border: 1px solid var(--garis); }
	table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
	th, td { padding: 0.5rem 0.35rem; text-align: center; border-bottom: 1px solid var(--garis); }
	tbody tr:last-child > * { border-bottom: 0; }
	thead th { background: var(--malam); color: #fff; font-weight: 650; font-size: 0.92rem; }
	thead th:first-child, tbody th { text-align: left; padding-left: 0.7rem; }
	tbody th { font-weight: 400; line-height: 1.2; }
	tbody th div { display: flex; align-items: center; gap: 0.5rem; }
	tbody th b { min-width: 1.6rem; font-family: var(--judul); font-size: 1.35rem; }
	tbody th span { white-space: nowrap; font-size: 0.84rem; color: var(--tinta-2); }
	td.imsak, td.maghrib { font-weight: 700; }
	tbody tr:nth-child(even) { background: #f6f7ef; }
	tbody tr.kini { background: var(--lampu); }
	tbody tr.kini span { color: var(--malam); }
	.kecil { margin-top: 0.7rem; font-size: 0.95rem; color: var(--tinta-2); }
	.hanya-cetak { display: none; }
	@media screen and (max-width: 639px) {
		.dzuhur, .ashar { display: none; }
		/* Teks besar di ponsel: sisakan tiga waktu terpenting agar tetap muat. */
		:global(:root[data-teks]) .isya { display: none; }
		th, td { padding-inline: 0.15rem; }
		td { font-size: min(0.95rem, 4.3vw); }
		:global(:root[data-teks]) td { font-size: min(0.95rem, 5.7vw); }
		thead th { font-size: min(0.8rem, 3.6vw); }
		:global(:root[data-teks]) thead th { font-size: min(0.8rem, 4.5vw); }
		thead th:first-child, tbody th { padding-left: 0.45rem; }
		tbody th div { gap: 0.25rem; }
		tbody th b { min-width: 1.25em; font-size: min(1.15rem, 6vw); }
		tbody th span { font-size: min(0.78rem, 4.4vw); }
	}
	@media (min-width: 640px) { .kecil { display: none; } tbody th span br { display: none; } tbody th span { font-size: 0.95rem; } }
	@media print {
		section { padding: 0; }
		th, td { padding: 1.5pt 4pt; }
		thead th { background: #fff; color: #000; border-bottom: 1.5pt solid #000; }
		tbody tr.kini, tbody tr:nth-child(even) { background: none; }
		tbody th span br { display: none; }
		.hanya-cetak { display: block; margin-top: 8pt; }
	}
</style>
