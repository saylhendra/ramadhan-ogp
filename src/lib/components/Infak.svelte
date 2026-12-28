<script lang="ts">
	import { rupiah, waLink } from '#lib/config.ts';
	import type { Settings } from '#lib/content.ts';
	import { formatDate } from '#lib/time.ts';
	import Icon from './Icon.svelte';

	let { settings }: { settings: Settings } = $props();
	const donation = $derived(settings.donation);
	const target = $derived(settings.budget.reduce((n, b) => n + b.amount, 0));

	let copied = $state<'' | 'ya' | 'gagal'>('');
	async function copy() {
		try {
			await navigator.clipboard.writeText(donation.accountNumber);
			copied = 'ya';
		} catch {
			copied = 'gagal';
		}
		setTimeout(() => (copied = ''), 4000);
	}
	const grouped = $derived(donation.accountNumber.replace(/^(\d{3})(\d{3})(\d+)$/, '$1 $2 $3'));
</script>

<section class="bagian gelap" id="infak">
	<div class="lebar tata">
		<div>
			<h2>Dalam keterbatasan tempat, kita luaskan ruang kepedulian</h2>
			{#each donation.story.split(/\n+/) as text, i (i)}<p class="cerita">{text}</p>{/each}
			<p class="target">Kebutuhan dana <strong>{rupiah(target)}</strong></p>
			{#if donation.collected}
				<p>Terkumpul {rupiah(donation.collected.amount)} per {formatDate(donation.collected.asOf)}</p>
			{/if}
			<details>
				<summary>Lihat rencana penggunaan dana</summary>
				<table>
					<tbody>
						{#each settings.budget as b, i (i)}
							<tr><th scope="row">{b.label}</th><td>{rupiah(b.amount)}</td></tr>
						{/each}
					</tbody>
				</table>
			</details>
		</div>

		<div class="rekening">
			<h3>Transfer infak</h3>
			{#if donation.accountNumber}
			<p>{donation.bank}</p>
			<p class="nomor">{grouped}</p>
			<p>a.n. <strong>{donation.accountName}</strong></p>
			<button type="button" class="tombol" onclick={copy}>
				<Icon name={copied === 'ya' ? 'cek' : 'salin'} />{copied === 'ya' ? 'Nomor tersalin' : 'Salin nomor rekening'}
			</button>
			<p class="sr" aria-live="polite">{copied === 'ya' ? 'Nomor rekening tersalin' : ''}</p>
			{#if copied === 'gagal'}<p role="alert">Tidak bisa menyalin otomatis. Tekan lama nomor di atas untuk menyalin.</p>{/if}
			{:else}
				<p>Untuk nomor rekening, silakan hubungi sekretariat lewat WhatsApp.</p>
			{/if}
			<a
				class="tombol garis"
				href={waLink(settings.phone, 'Assalamu’alaikum, saya ingin konfirmasi infak Ramadhan 1448 H.')}
				target="_blank"
				rel="noopener noreferrer"><Icon name="pesan" />Konfirmasi lewat WhatsApp</a
			>
			<p class="ingat">Pastikan nama penerima sesuai sebelum mengirim.</p>
		</div>
	</div>
</section>

<style>
	section { background: var(--malam); color: #fff; }
	.tata { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2rem 4rem; }
	h2 { font-size: clamp(1.6rem, 1.1rem + 2vw, 2.3rem); }
	.cerita { margin-top: 0.9rem; max-width: 36rem; color: #dcdcf0; }
	.target { margin-top: 1.3rem; }
	.target strong { display: block; font-family: var(--judul); font-size: min(2.2rem, 10vw); line-height: 1.2; color: var(--lampu); }
	details { margin-top: 0.8rem; }
	summary { display: inline-block; padding: 0.7rem 0; cursor: pointer; font-weight: 650; text-decoration: underline; text-underline-offset: 0.2em; }
	table { width: 100%; max-width: 36rem; border-collapse: collapse; }
	th { font-weight: 400; text-align: left; overflow-wrap: anywhere; }
	th, td { padding: 0.5rem 0; border-bottom: 1px solid rgb(255 255 255 / 0.18); }
	td { padding-left: 1rem; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
	.rekening { align-self: start; display: grid; gap: 0.6rem; padding: clamp(1.2rem, 4vw, 2rem); border-radius: 1.2rem; background: #fff; color: var(--tinta); }
	.rekening { --fokus: var(--tautan); }
	h3 { font-size: 1.4rem; }
	.nomor { overflow-wrap: anywhere; font-family: var(--judul); font-size: min(clamp(1.8rem, 8.5vw, 2.7rem), 10vw); font-weight: 700; line-height: 1.15; word-spacing: 0.12em; white-space: nowrap; user-select: all; }
	.rekening .tombol { width: 100%; }
	.rekening .garis { color: var(--tautan); }
	.rekening .garis:hover { background: rgb(56 60 158 / 0.08); }
	.ingat { font-size: 0.95rem; color: var(--tinta-2); }
	@media (min-width: 900px) { .tata { grid-template-columns: 1.3fr 1fr; } }
</style>
