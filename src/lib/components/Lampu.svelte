<script lang="ts">
	import { coords } from '#lib/config.ts';
	import { LABEL, prayerTimes, type PrayerKey } from '#lib/prayer.ts';
	import type { Schedule } from '#lib/schedule.ts';
	import { dayOfMonth, formatClock, formatDate, monthShort, wibDate } from '#lib/time.ts';
	import { ui } from '#lib/ui.svelte.ts';

	let { now, schedule }: { now: Date | null; schedule: Schedule } = $props();

	const days = $derived(
		Array.from({ length: schedule.days }, (_, i) => {
			const date = schedule.dateOfDay(i + 1);
			return { n: i + 1, date, special: schedule.startsOn(date) };
		})
	);
	const today = $derived(now ? wibDate(now) : null);
	const todayN = $derived(today ? schedule.ramadhanDay(today) : null);

	let picked = $state<number | null>(null);
	const selected = $derived(picked ?? todayN ?? 1);
	const date = $derived(schedule.dateOfDay(selected));
	const times = $derived(prayerTimes(date, coords.lat, coords.lng));
	const list = $derived(schedule.eventsOn(date));
	const keys = Object.keys(LABEL) as PrayerKey[];
</script>

<section class="bagian gelap" id="hari-ini">
	<div class="lebar">
		<h2>Satu lampu untuk setiap hari puasa</h2>
		<p class="pengantar">
			Sentuh satu lampu untuk melihat waktu imsak, waktu berbuka, dan kegiatan hari itu.
			Lampu menyala satu per satu selama Ramadhan.
		</p>

		<ol class="untai">
			{#each days as d, i (d.n)}
				<li style="--n:{i}">
					<button
						type="button"
						class={{ w1: i % 4 === 1, w2: i % 4 === 2, w3: i % 4 === 3, nyala: today !== null && d.date <= today, kini: d.n === todayN }}
						aria-pressed={d.n === selected}
						aria-label="Hari ke-{d.n}, {formatDate(d.date)}{d.n === todayN ? ', hari ini' : ''}{d.special.length ? ', mulai ' + d.special.map((e) => e.title).join(' dan ') : ''}"
						onclick={() => (picked = d.n)}
					>
						<b>{d.n}</b>
					</button>
					<small aria-hidden="true">{dayOfMonth(d.date)} {monthShort(d.date)}{#if d.special.length}<i>★</i>{/if}</small>
				</li>
			{/each}
		</ol>
		<p class="ket"><i>★</i> ada acara khusus yang dimulai hari itu</p>

		<div class="navigasi" id="jadwal-harian" tabindex="-1">
			<label for="pilih-hari">Jadwal harian</label>
			<div class="kendali">
				<button type="button" aria-label="Hari sebelumnya" disabled={selected <= 1} onclick={() => (picked = selected - 1)}>←</button>
				<select id="pilih-hari" value={selected} onchange={(e) => (picked = Number(e.currentTarget.value))}>
					{#each days as d (d.n)}<option value={d.n}>Hari ke-{d.n} · {dayOfMonth(d.date)} {monthShort(d.date)}</option>{/each}
				</select>
				<button type="button" aria-label="Hari berikutnya" disabled={selected >= schedule.days} onclick={() => (picked = selected + 1)}>→</button>
			</div>
		</div>
		<div class="panel" aria-live="polite">
			<div>
				<h3><span class="nw">Hari ke-{selected}</span>{selected === todayN ? ' (hari ini)' : ''}</h3>
				<p>{formatDate(date)}</p>
				<dl>
					{#each keys as k (k)}
						<div class={{ utama: k === 'imsak' || k === 'maghrib' }}>
							<dt>{k === 'maghrib' ? 'Maghrib, buka' : LABEL[k]}</dt>
							<dd>{formatClock(times[k])}</dd>
						</div>
					{/each}
				</dl>
			</div>
			<div>
				<h3>Kegiatan</h3>
				<ul>
					{#each list as e (e.id)}
						<li class={{ khusus: !schedule.isRoutine(e) }}>
							<a href="#acara-{e.id}" onclick={() => (ui.group = 'semua')}>{e.title}</a>
							<span>{e.time}</span>
						</li>
					{:else}
						<li>Belum ada kegiatan pada hari ini.</li>
					{/each}
				</ul>
			</div>
		</div>
	</div>
</section>

<style>
	section { background: var(--malam); color: #fff; }
	.pengantar { color: #d5d6ee; }
	.untai {
		--cols: 6; --row: 6.4rem; --turun: 1.3rem;
		display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows: var(--row); margin-top: 1.5rem;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 64' preserveAspectRatio='none'%3E%3Cpath d='M0 4Q50 30 100 4' fill='none' stroke='%238184b8' stroke-width='2' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E") 0 0 / 100% var(--row);
	}
	.untai li { display: flex; flex-direction: column; align-items: center; padding-top: 0.4rem; }
	/* Kabel berbentuk parabola: lampu turun mengikuti posisinya dalam baris. */
	@supports (width: calc(mod(5, 3) * 1px)) {
		.untai li {
			--t: calc((mod(var(--n), var(--cols)) + 0.5) / var(--cols) * 2 - 1);
			transform: translateY(calc((1 - var(--t) * var(--t)) * var(--turun)));
		}
	}
	.untai button {
		--c: var(--lampu);
		position: relative; display: grid; place-items: center; width: min(2.9rem, 92%); height: 3.1rem; margin-top: 0.55rem; padding: 0;
		border: 2px solid var(--c); border-radius: 46% 46% 50% 50% / 38% 38% 62% 62%;
		background: rgb(255 255 255 / 0.06); color: #fff; font-family: var(--judul); font-size: 1.15rem;
		transition: background 0.2s, box-shadow 0.2s;
	}
	.untai button::before {
		content: ''; position: absolute; bottom: calc(100% - 1px); width: 0.9rem; height: 0.62rem; border-radius: 0.2rem 0.2rem 0 0; background: #8184b8;
	}
	/* Area sentuh sampai tepi sel */
	.untai button::after { content: ''; position: absolute; inset: -0.5rem -0.2rem -1.3rem; }
	.untai .w1 { --c: var(--lampu-merah); }
	.untai .w2 { --c: var(--lampu-biru); }
	.untai .w3 { --c: var(--lampu-ungu); }
	.untai button:hover { background: rgb(255 255 255 / 0.18); }
	.untai .nyala { background: var(--c); color: var(--malam); box-shadow: 0 0 1.1rem color-mix(in srgb, var(--c) 60%, transparent); }
	.untai .nyala:hover { background: color-mix(in srgb, var(--c) 80%, #fff); }
	.untai button[aria-pressed='true'] { outline: 3px solid #fff; outline-offset: 3px; }
	.untai .kini { animation: denyut 2.6s ease-in-out infinite; }
	@keyframes denyut { 50% { box-shadow: 0 0 2.2rem var(--c); } }
	.untai small { margin-top: 0.35rem; font-size: min(0.78rem, 3.8vw); white-space: nowrap; color: #d5d6ee; }
	i { font-style: normal; color: var(--lampu); }
	.untai i { margin-left: 0.1rem; }
	.ket { margin-top: 1.8rem; font-size: 0.95rem; color: #d5d6ee; }

	.navigasi { scroll-margin-top: 5rem; margin-top: 2rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .65rem; }
	.navigasi label { font: 600 1.55rem var(--judul); }
	.kendali { display: flex; align-items: stretch; gap: .25rem; max-width: 100%; }
	.kendali button, .kendali select { min-height: 2.65rem; color: white; background: var(--malam-2); border: 1px solid #819b8c; border-radius: .5rem; font: inherit; }
	.kendali select { min-width: 0; padding-inline: .35rem; }
	.kendali button { width: 2.65rem; }
	.kendali button:disabled { opacity: .5; cursor: default; }
	.panel { display: grid; gap: 1.6rem 3rem; margin-top: 1rem; padding: clamp(1.1rem, 3vw, 2rem); border-radius: 1.2rem; background: var(--malam-2); }
	h3 { font-size: 1.4rem; }
	.nw { white-space: nowrap; }
	dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(7.6rem, 100%), 1fr)); gap: 0.5rem; margin-top: 0.9rem; }
	dl div { padding: 0.5rem 0.8rem; border-radius: 0.7rem; background: rgb(255 255 255 / 0.07); }
	dl .utama { background: var(--lampu); color: var(--malam); }
	dt { font-size: 0.92rem; }
	dd { font-family: var(--judul); font-size: 1.5rem; line-height: 1.2; font-variant-numeric: tabular-nums; }
	.panel ul { display: grid; gap: 0.7rem; margin-top: 0.8rem; }
	.panel li { padding-left: 0.9rem; border-left: 3px solid #6b6ea8; }
	.panel li.khusus { border-color: var(--lampu); }
	.panel a { display: flex; align-items: center; min-height: 2.5rem; color: #fff; font-weight: 650; }
	.panel li span { font-size: 0.95rem; color: #d5d6ee; }

	@media (max-width: 639px) { :global(:root[data-teks='2']) .untai { --cols: 5; } }
	@media (min-width: 640px) { .untai { --cols: 10; } }
	@media (min-width: 1000px) {
		.untai { --cols: 15; --turun: 1.7rem; --row: 6.9rem; }
		.panel { grid-template-columns: 1.2fr 1fr; }
	}
</style>
