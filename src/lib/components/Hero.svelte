<script lang="ts">
	import { coords, ramadhan, site } from '#lib/config.ts';
	import { LABEL, prayerTimes, skyAt, type PrayerKey } from '#lib/prayer.ts';
	import { nextEvent, phaseOn, ramadhanDay } from '#lib/schedule.ts';
	import { addDays, atWib, countdown, diffDays, formatClock, formatDate, wibDate, wibMinutes } from '#lib/time.ts';
	import Kampung from './Kampung.svelte';

	let { now }: { now: Date | null } = $props();

	const today = $derived(now ? wibDate(now) : null);
	const minutes = $derived(now ? wibMinutes(now) : 0);
	const times = $derived(today ? prayerTimes(today, coords.lat, coords.lng) : null);
	const phase = $derived(today ? phaseOn(today) : 'pra');
	const day = $derived(today ? ramadhanDay(today) : null);
	const daysLeft = $derived(today ? diffDays(today, ramadhan.start) : null);
	const upcoming = $derived(today ? nextEvent(today) : null);
	const sky = $derived(times ? skyAt(minutes, times) : 'malam');

	const keys = $derived(
		(Object.keys(LABEL) as PrayerKey[]).filter((k) => k !== 'imsak' || phase === 'ramadhan')
	);
	const nextKey = $derived(times ? keys.find((k) => times[k] > minutes) : undefined);

	/** Saat puasa: menuju Maghrib. Setelah berbuka: menuju Imsak hari puasa berikutnya. */
	const target = $derived.by(() => {
		if (!now || !today || !times || phase !== 'ramadhan') return null;
		if (minutes < times.imsak) return { label: 'Menuju Imsak', at: atWib(today, times.imsak) };
		if (minutes < times.maghrib) return { label: 'Menuju Maghrib, waktu berbuka', at: atWib(today, times.maghrib) };
		const next = addDays(today, 1);
		if (ramadhanDay(next) === null) return null;
		return { label: 'Menuju Imsak besok', at: atWib(next, prayerTimes(next, coords.lat, coords.lng).imsak) };
	});
	const left = $derived(target && now ? countdown(target.at.getTime() - now.getTime()) : null);
	/** Bintang acak yang selalu sama, supaya hasil prerender dan browser cocok. */
	const rnd = (i: number, k: number) => {
		const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
		return Math.round((v - Math.floor(v)) * 1000) / 1000;
	};
	const stars = Array.from({ length: 90 }, (_, i) => ({
		x: rnd(i, 1) * 1000,
		y: rnd(i, 2) * 380,
		r: 0.5 + rnd(i, 3) * 0.9,
		o: 0.35 + rnd(i, 4) * 0.6
	}));
	const pad = (n: number) => String(n).padStart(2, '0');
	const inDays = (n: number) => (n === 1 ? 'besok' : `${n} hari lagi`);
</script>

<section class="hero gelap" data-sky={sky} id="atas">
	<svg class="bintang" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
		{#each stars as s, i (i)}<circle cx={s.x} cy={s.y} r={s.r} fill={i % 5 ? '#fff' : '#ffe2b0'} opacity={s.o} />{/each}
	</svg>
	<div class="lebar tata">
		<h1 class="judul"><span lang="ar" dir="rtl">رمضان</span> Ramadhan 1448 H</h1>
		<div class="lampu-besar">
			<div class="bohlam">
				{#if phase === 'ramadhan' && day}
					<span>Hari ke</span><strong>{day}</strong>
				{:else if phase === 'pra' && daysLeft !== null}
					<strong>{daysLeft}</strong><span>hari lagi</span>
				{:else if phase === 'pra'}
					<strong>8</strong><span>Feb 2027</span>
				{:else}
					<strong class="kecil">Syawal</strong><span>1448 H</span>
				{/if}
			</div>
		</div>

		<div class="kata">
			<p class="tema">{site.theme}</p>
			<p class="untuk">Untuk warga Orchid Green Park dan Chiba Residence</p>
		</div>

		<div class="kabar">
			{#if left && target}
				<p class="label">{target.label}</p>
				<p class="mundur" role="timer" aria-live="off">
					{pad(left.jam)}<small>jam</small> {pad(left.menit)}<small>menit</small> {pad(left.detik)}<small>detik</small>
				</p>
			{:else if phase === 'pra'}
				<p class="label">1 Ramadhan 1448 H</p>
				<p class="tanggal">{formatDate(ramadhan.start)}</p>
				{#if !ramadhan.isbatConfirmed}<p class="catatan">Perkiraan, menunggu sidang isbat</p>{/if}
			{:else if phase === 'ramadhan'}
				<p class="tanggal">Hari terakhir puasa</p>
				<p class="catatan">1 Syawal menunggu sidang isbat</p>
			{:else if phase === 'syawal'}
				<p class="tanggal">Selamat Idulfitri 1448 H</p>
			{:else}
				<p class="tanggal">Rangkaian kegiatan telah selesai</p>
				<p class="catatan">Terima kasih kepada seluruh warga dan panitia.</p>
			{/if}
			{#if upcoming && today}
				<p class="berikut">
					<span class="label">{upcoming.date === today ? 'Acara hari ini' : `Acara berikutnya, ${inDays(diffDays(today, upcoming.date))}`}</span>
					<a href="#acara-{upcoming.event.id}">{upcoming.event.title}</a>
					{#if upcoming.event.options}<span class="catatan">Tanggal belum pasti</span>{/if}
				</p>
			{/if}
			<div class="aksi">
				<a class="tombol" href="#kegiatan">Lihat kegiatan</a>
				<a class="tombol garis" href="#infak">Salurkan infak</a>
			</div>
		</div>
	</div>
	<Kampung />
</section>

<section class="shalat gelap" aria-label="Waktu shalat hari ini di Depok">
	<div class="lebar">
		<p>Waktu shalat hari ini, Depok (WIB)</p>
		<ul style="--k:{keys.length}">
			{#each keys as k (k)}
				<li class={{ berikutnya: k === nextKey }}>
					<span>{LABEL[k]}</span><strong>{times ? formatClock(times[k]) : '–'}</strong>
					{#if k === nextKey}<em>berikutnya</em>{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.hero {
		position: relative; overflow: hidden; color: #fff; isolation: isolate;
		background: linear-gradient(#12132b, #232659 62%, #43397a);
	}
	.bintang { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; opacity: 0; }
	.hero[data-sky='malam'] .bintang { opacity: 1; }
	.hero[data-sky='fajar'] { background: linear-gradient(#1a2252, #3d3f80 58%, #a85a72); }
	.hero[data-sky='siang'] { background: linear-gradient(#1d3f80, #2c5c9c 65%, #4a7ab2); }
	.hero[data-sky='senja'] { background: linear-gradient(#251d4c, #64305f 60%, #c65a3c); }

	.tata { display: grid; gap: 0.9rem min(1rem, 4vw); grid-template-columns: 1fr auto; padding-bottom: 1rem; }
	.lampu-besar { position: relative; padding-top: 3.2rem; }
	.lampu-besar::before { content: ''; position: absolute; top: 0; left: 50%; width: 3px; height: 2.3rem; margin-left: -1.5px; background: #0b0c1e; }
	.lampu-besar::after { content: ''; position: absolute; top: 2.1rem; left: 50%; width: 26%; height: 1.4rem; margin-left: -13%; border-radius: 0.4rem 0.4rem 0 0; background: #0b0c1e; }
	.bohlam {
		display: grid; place-content: center; justify-items: center; width: min(8rem, 34vw); aspect-ratio: 14 / 15;
		border-radius: 46% 46% 50% 50% / 38% 38% 62% 62%;
		background: radial-gradient(circle at 50% 42%, #fff3d6, #ffcf7d 48%, var(--lampu) 78%);
		box-shadow: 0 0 2.5rem rgb(255 184 74 / 0.55), 0 0 7rem rgb(255 184 74 / 0.35);
		color: var(--malam); font-size: min(1rem, 4.8vw); font-weight: 650; line-height: 1.1;
	}
	.bohlam strong { font-family: var(--judul); font-size: 3.5em; line-height: 0.95; }
	.bohlam strong.kecil { font-size: 1.7em; }

	.judul { align-self: end; min-width: 0; }
	h1 { font-size: min(2.6rem, 9vw); font-weight: 700; overflow-wrap: normal; }
	h1 [lang='ar'] { display: block; font-size: 1.25em; font-weight: 500; line-height: 1.3; text-align: left; color: var(--lampu); }
	.kata, .kabar { grid-column: 1 / -1; }
	.tema { font-size: clamp(1.15rem, 1rem + 0.8vw, 1.5rem); font-weight: 600; line-height: 1.35; }
	.untuk { margin-top: 0.25rem; }

	.label { display: block; font-weight: 600; color: #ffdda3; }
	.tanggal { font-family: var(--judul); font-size: 1.6rem; line-height: 1.25; word-spacing: 0.12em; }
	.catatan { display: block; font-size: 0.95rem; }
	.mundur { font-family: var(--judul); font-size: clamp(2rem, 9vw, 3rem); line-height: 1.2; font-variant-numeric: tabular-nums; }
	.mundur small { margin: 0 0.35rem 0 0.15rem; font-family: var(--isi); font-size: 0.95rem; }
	.berikut { margin-top: 0.9rem; }
	.berikut a { display: inline-block; padding-block: 0.4rem; color: #fff; font-size: 1.15rem; font-weight: 650; }
	.aksi { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 1.2rem; }

	.aksi .tombol { flex: 1 1 auto; padding-inline: 0.7rem; }

	.shalat { background: var(--malam); color: #fff; padding-block: 1.2rem 0; }
	.shalat p { font-weight: 600; margin-bottom: 0.6rem; }
	.shalat ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(5.9rem, 1fr)); gap: 0.5rem; }
	.shalat li { display: flex; flex-direction: column; padding: 0.55rem 0.8rem; border-radius: 0.8rem; background: var(--malam-2); line-height: 1.3; }
	.shalat strong { font-family: var(--judul); font-size: 1.5rem; font-variant-numeric: tabular-nums; }
	.shalat em { font-style: normal; font-size: 0.85rem; font-weight: 650; }
	.shalat .berikutnya { background: var(--lampu); color: var(--malam); }

	@media (min-width: 800px) {
		.tata { grid-template-columns: 1fr auto; grid-template-rows: auto auto 1fr; column-gap: 3rem; padding-bottom: 0; }
		.judul { padding-top: 2rem; }
		h1 { font-size: clamp(3rem, 5.6vw, 4.4rem); }
		.kata, .kabar { grid-column: 1; }
		.lampu-besar { grid-column: 2; grid-row: 1 / 4; padding-top: 5.6rem; margin-right: clamp(0rem, 6vw, 5rem); }
		.lampu-besar::before { height: 4.7rem; }
		.lampu-besar::after { top: 4.5rem; }
		.aksi .tombol { flex: none; padding-inline: 1.25rem; }
		.bohlam { width: 13rem; font-size: 1.3rem; }
		.bohlam strong { font-size: 4.6em; }
		.bohlam strong.kecil { font-size: 2em; }
		.shalat ul { grid-template-columns: repeat(var(--k), 1fr); }
	}
</style>
