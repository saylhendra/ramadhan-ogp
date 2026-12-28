<script lang="ts">
	import { formatPhone, site, waLink } from '#lib/config.ts';
	import type { Settings } from '#lib/content.ts';
	import Icon from './Icon.svelte';

	let { settings }: { settings: Settings } = $props();
	const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`;
	let shared = $state('');

	async function share() {
		const url = location.origin + location.pathname;
		if (navigator.share) {
			try {
				await navigator.share({ title: site.title, text: site.description, url });
			} catch {
				// Pengunjung menutup dialog berbagi.
			}
			return;
		}
		try {
			await navigator.clipboard.writeText(url);
			shared = 'Tautan tersalin. Tempel di grup WhatsApp warga.';
		} catch {
			shared = `Salin tautan ini: ${url}`;
		}
	}
</script>

<section class="bagian" id="lokasi">
	<div class="lebar tata">
		<div>
			<h2>Lokasi dan kontak</h2>
			<p class="nama">{settings.mosque}</p>
			<p>{settings.address}</p>
			<p class="catatan">Selama renovasi, kegiatan berlangsung di masjid sementara di dalam perumahan.</p>
		</div>
		<div class="aksi">
			<a class="tombol" href={map} target="_blank" rel="noopener noreferrer"><Icon name="lokasi" />Buka di Google Maps</a>
			<a class="tombol garis" href={waLink(settings.phone, 'Assalamu’alaikum, saya ingin bertanya tentang kegiatan Ramadhan 1448 H.')} target="_blank" rel="noopener noreferrer">
				<Icon name="pesan" /><span>WhatsApp sekretariat <span class="nw">{formatPhone(settings.phone)}</span></span>
			</a>
			<button type="button" class="tombol garis" onclick={share}><Icon name="bagikan" />Bagikan halaman ini</button>
			<p aria-live="polite">{shared}</p>
		</div>
	</div>
</section>

<footer class="gelap jangan-cetak">
	<div class="lebar">
		<p>DKM {settings.mosque}</p>
		<p><a href={site.mosqueUrl} target="_blank" rel="noopener noreferrer">Kunjungi situs masjid</a></p>
	</div>
</footer>

<style>
	section { background: var(--putih); }
	.tata { display: grid; gap: 1.5rem 4rem; }
	.nama { margin: 0.8rem 0 0.2rem; font-size: 1.15rem; font-weight: 650; }
	.catatan { margin-top: 0.7rem; color: var(--tinta-2); }
	.aksi { display: grid; gap: 0.6rem; align-content: start; }
	.nw { white-space: nowrap; }
	footer { background: var(--malam); color: #fff; padding-block: 1.6rem; }
	footer .lebar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.4rem 2rem; }
	footer a { display: inline-block; padding-block: 0.6rem; color: #fff; }
	@media (min-width: 800px) { .tata { grid-template-columns: 1.3fr 1fr; } }
</style>
