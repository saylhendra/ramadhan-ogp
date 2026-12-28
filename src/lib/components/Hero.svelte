<script lang="ts">
	import { coords } from '#lib/config.ts';
	import type { Settings } from '#lib/content.ts';
	import { LABEL, prayerTimes, skyAt, type PrayerKey } from '#lib/prayer.ts';
	import type { Schedule } from '#lib/schedule.ts';
	import { addDays, atWib, countdown, dayOfMonth, diffDays, formatClock, formatDate, monthShort, wibDate, wibMinutes } from '#lib/time.ts';
	import { asset } from '$app/paths';
	import Icon from './Icon.svelte';
	import Lentera from './Lentera.svelte';

	let { now, settings, schedule }: { now: Date | null; settings: Settings; schedule: Schedule } = $props();
	const ramadhan = $derived(settings.ramadhan);

	const today = $derived(now ? wibDate(now) : null);
	const minutes = $derived(now ? wibMinutes(now) : 0);
	const times = $derived(today ? prayerTimes(today, coords.lat, coords.lng) : null);
	const phase = $derived(today ? schedule.phaseOn(today) : 'pra');
	const day = $derived(today ? schedule.ramadhanDay(today) : null);
	const daysLeft = $derived(today ? diffDays(today, ramadhan.start) : null);
	const upcoming = $derived(today ? schedule.nextEvent(today) : null);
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
		if (schedule.ramadhanDay(next) === null) return null;
		return { label: 'Menuju Imsak besok', at: atWib(next, prayerTimes(next, coords.lat, coords.lng).imsak) };
	});
	const left = $derived(target && now ? countdown(target.at.getTime() - now.getTime()) : null);
	const pad = (n: number) => String(n).padStart(2, '0');
	const inDays = (n: number) => (n === 1 ? 'besok' : `${n} hari lagi`);
</script>

<section class="hero" data-sky={sky} id="atas">
	<div class="lebar tata">
		<div class="intro">
			<p class="tempat"><span aria-hidden="true">✦</span> Sawangan, Depok</p>
			<h1>Ramadhan <em>1448 H</em></h1>
			<p class="tema">{settings.theme}</p>
			<p class="untuk">Untuk warga Orchid Green Park dan Chiba Residence.</p>
			<div class="aksi">
				<a class="tombol utama" href="#kegiatan"><Icon name="kegiatan" />Lihat kegiatan</a>
				<a class="tombol garis" href="#infak"><Icon name="infak" />Salurkan infak</a>
			</div>
		</div>
		<figure class="potret">
			<div class="bingkai">
				<img src={asset('foto/gang-lampu.webp')} alt="Untaian lampu Ramadhan menerangi gang di Orchid Green Park" width="627" height="573" fetchpriority="high" />
				<span class="arab" lang="ar" dir="rtl">رمضان</span>
			</div>
			<a class="pintasan-lampu" href="#jadwal-harian">
				<span class="sepasang"><Lentera kecil /><Lentera /></span>
				<span class="pintasan-label">Jadwal harian ↓</span>
			</a>
			<figcaption class="hitung">{#if phase === 'ramadhan' && day}
					<span>Hari ke</span><strong>{day}</strong>
				{:else if phase === 'pra' && daysLeft !== null}
					<strong>{daysLeft}</strong><span>hari lagi</span>
				{:else if phase === 'pra'}
					<strong>{dayOfMonth(ramadhan.start)}</strong><span>{monthShort(ramadhan.start)} {ramadhan.start.slice(0, 4)}</span>
				{:else}
					<strong class="kecil">Syawal</strong><span>1448 H</span>
				{/if}</figcaption>
		</figure>
		<div class="kabar">
			<div>{#if left && target}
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
				{#if !ramadhan.isbatConfirmed}<p class="catatan">1 Syawal menunggu sidang isbat</p>{/if}
			{:else if phase === 'syawal'}
				<p class="tanggal">Selamat Idulfitri 1448 H</p>
			{:else}
				<p class="tanggal">Rangkaian kegiatan telah selesai</p>
				<p class="catatan">Terima kasih kepada seluruh warga dan panitia.</p>
			{/if}
			</div>
			{#if upcoming && today}
				<p class="berikut">
					<span class="label">{upcoming.date === today ? 'Acara hari ini' : `Acara berikutnya, ${inDays(diffDays(today, upcoming.date))}`}</span>
					<a href="#acara-{upcoming.event.id}">{upcoming.event.title}</a>
					{#if upcoming.event.altDate}<span class="catatan">Tanggal belum pasti</span>{/if}
				</p>
			{/if}
		</div>
	</div>
</section>

<section class="shalat gelap" aria-label="Waktu shalat hari ini di Depok">
	<div class="lebar">
		<div class="shalat-judul"><Icon name="imsakiyah" /><div><h2>Waktu shalat hari ini</h2><p>Depok · WIB</p></div></div>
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
	.hero { overflow: hidden; background: radial-gradient(ellipse at 88% 30%, #f0e8cd, transparent 50%), #faf8ef; }
	.tata { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2rem; padding-block: clamp(2.25rem, 5vw, 4.5rem) 1.6rem; }
	.intro { align-self: center; }
	.tempat { display: flex; gap: .65rem; align-items: center; font-size: .8rem; font-weight: 700; text-transform: uppercase; letter-spacing: .15em; color: #546553; }
	.tempat span { color: #987537; font-size: 1.3rem; }
	h1 { font: 500 min(clamp(3.35rem, 7.6vw, 6rem), 18vw)/.99 Georgia, serif; letter-spacing: -.065em; margin-block: .8rem 1.15rem; }
	h1 em { display: block; color: #92703a; font-weight: 400; }
	.tema { max-width: 30ch; font: 500 clamp(1.25rem, 2.1vw, 1.7rem)/1.3 Georgia, serif; text-wrap: balance; }
	.untuk { margin-top: .6rem; color: var(--tinta-2); }
	.aksi { display: flex; flex-wrap: wrap; gap: .65rem; margin-top: 1.35rem; }
	.utama { background: var(--malam); color: white; }
	.utama:hover { background: #285d50; }
	.potret { position: relative; width: min(90%, 24rem); justify-self: center; align-self: center; padding: .42rem; border: 1px solid #b59a62; border-radius: 50% 50% .55rem .55rem; }
	.pintasan-lampu { position: absolute; z-index: 2; top: 3%; right: -2%; display: grid; justify-items: center; gap: .25rem; text-decoration: none; }
	.sepasang { display: flex; align-items: flex-start; gap: .2rem; }
	.pintasan-label { padding: .25rem .6rem; border: 1px solid #bfaa78; border-radius: 1rem; font-size: .8rem; font-weight: 650; background: #fff6df; color: #244739; }
	.bingkai { position: relative; overflow: hidden; border-radius: inherit; background: var(--malam); }
	.bingkai img { width: 100%; height: auto; aspect-ratio: 1.12; object-fit: cover; }
	.bingkai::after { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg, #08251de0, transparent 50%); }
	.arab { position: absolute; color: #ffedc9; font-family: 'Reem Kufi', serif; bottom: .65rem; right: 1.2rem; z-index: 1; font-size: 2rem; }
	.hitung { position: absolute; left: -1rem; bottom: 1.3rem; display: flex; align-items: baseline; flex-wrap: wrap; gap: .35rem; border-radius: .35rem; padding: .35rem .85rem; background: #fff6db; color: var(--malam); box-shadow: 0 4px 18px #09201426; }
	.hitung strong { font: 600 1.65rem Georgia, serif; }
	.hitung span { font-size: .9rem; }
	.kabar { grid-column: 1/-1; display: flex; gap: 1rem 3rem; flex-wrap: wrap; border-top: 1px solid var(--garis); padding-top: 1.05rem; }
	.label, .catatan { display: block; color: var(--tinta-2); font-size: .88rem; }
	.tanggal, .berikut a, .mundur { font-weight: 650; }
	.berikut a { display: flex; align-items: center; min-height: 2.75rem; }
	.mundur { font-size: 1.4rem; font-variant-numeric: tabular-nums; }
	.mundur small { font-size: .8rem; margin-inline: .15rem .4rem; }
	.shalat { background: var(--malam); color: white; padding-block: 1.1rem; border-bottom: 1px solid #547367; }
	.shalat .lebar { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 2rem; }
	.shalat-judul { display: flex; gap: .7rem; align-items: center; }
	.shalat-judul :global(svg) { color: var(--lampu); }
	.shalat h2 { font-size: 1.12rem; }
	.shalat p { color: #d6e3d8; font-size: .85rem; }
	.shalat ul { flex: 1 1 32rem; display: grid; grid-template-columns: repeat(auto-fit,minmax(min(4.4rem,100%),1fr)); gap: .35rem; }
	.shalat li { display: grid; align-content: start; padding: .45rem .3rem; text-align: center; line-height: 1.3; border-radius: .45rem; }
	.shalat li span, .shalat em { font-size: .85rem; }
	.shalat strong { font-size: 1.26rem; font-variant-numeric: tabular-nums; }
	.shalat em { font-style: normal; }
	.shalat .berikutnya { background: #ecd8a4; color: var(--malam); }
	.hero[data-sky='malam'] .bingkai, .hero[data-sky='senja'] .bingkai { box-shadow: 0 0 1.5rem #c59e5026; }
	@media (min-width: 740px) { .tata { grid-template-columns: 1.1fr 1fr; } }
</style>
