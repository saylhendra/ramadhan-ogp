<script lang="ts">
	import { asset } from '$app/paths';

	/** Dokumentasi tahun-tahun sebelumnya, dari lampiran proposal. */
	const photos = [
		{ src: asset('foto/gang-lampu.webp'), w: 627, h: 573, text: 'Lampu hias di gang OGP', alt: 'Gang perumahan pada malam hari dengan untaian lampu warna-warni di atas jalan' },
		{ src: asset('foto/pawai.webp'), w: 598, h: 336, text: 'Pawai Ramadhan', alt: 'Rombongan warga dan anak-anak berjalan membawa spanduk marhaban ya Ramadhan' },
		{ src: asset('foto/tarawih.webp'), w: 588, h: 331, text: 'Tarawih dan kultum', alt: 'Jamaah duduk di halaman masjid pada malam hari' },
		{ src: asset('foto/gerbang.webp'), w: 808, h: 373, text: 'Gerbang perumahan', alt: 'Gerbang perumahan pada malam hari dengan lengkung lampu kuning' },
		{ src: asset('foto/tadarus.webp'), w: 598, h: 367, text: 'Tadarus ba’da tarawih', alt: 'Bapak-bapak duduk melingkar membaca Al-Qur’an di dalam masjid' },
		{ src: asset('foto/sholat-ied.webp'), w: 584, h: 524, text: 'Shalat Id di lapangan', alt: 'Jamaah duduk bersaf di lapangan saat shalat Id' }
	];

	let viewer: HTMLDialogElement;
	let opened = $state(false);
	let index = $state(0);
	const photo = $derived(photos[index]);

	function openPhoto(i: number) {
		index = i;
		opened = true;
		viewer.showModal();
	}

	function step(delta: number) {
		index = (index + delta + photos.length) % photos.length;
	}
</script>

<section class="bagian" id="galeri">
	<div class="lebar">
		<h2>Suasana Ramadhan sebelumnya</h2>
		<ul>
			{#each photos as p, i (p.src)}
				<li>
					<figure>
						<button class="thumbnail" type="button" aria-label={'Perbesar foto ' + p.text} onclick={() => openPhoto(i)}>
							<img src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" />
							<span aria-hidden="true">⤢</span>
						</button>
						<figcaption>{p.text}</figcaption>
					</figure>
				</li>
			{/each}
		</ul>
	</div>
	<dialog bind:this={viewer} onclose={() => (opened = false)} aria-labelledby="judul-foto">
		<div class="kontrol">
			<span aria-live="polite">Foto {index + 1} dari {photos.length}</span>
			<button type="button" onclick={() => viewer.close()}>Tutup ×</button>
		</div>
		<img class="besar" src={opened ? photo.src : undefined} alt={photo.alt} />
		<div class="kontrol">
			<strong id="judul-foto">{photo.text}</strong>
			<div class="panah">
				<button type="button" aria-label="Foto sebelumnya" onclick={() => step(-1)}>←</button>
				<button type="button" aria-label="Foto berikutnya" onclick={() => step(1)}>→</button>
			</div>
		</div>
	</dialog>
</section>

<style>
	.thumbnail { display: block; position: relative; width: 100%; border: 0; padding: 0; background: transparent; border-radius: 1rem; cursor: zoom-in; }
	.thumbnail span { position: absolute; bottom: .6rem; right: .6rem; display: grid; place-items: center; width: 1.8rem; height: 1.8rem; border-radius: 50%; background: #133f34; color: white; }
	dialog { width: min(42rem, 94vw); max-height: 90dvh; margin: auto; padding: .85rem; border: 1px solid var(--garis); border-radius: 1rem; background: #faf8ef; color: var(--tinta); }
	dialog::backdrop { background: #081d17dc; }
	.besar { height: min(56dvh, 28rem); aspect-ratio: auto; object-fit: contain; background: #102c24; border-radius: .5rem; }
	.kontrol { display: flex; align-items: center; justify-content: space-between; gap: .5rem; padding-block: .4rem; }
	.panah { display: flex; gap: .3rem; }
	.kontrol button { min-width: 2.5rem; min-height: 2.5rem; padding-inline: .55rem; border: 1px solid var(--garis); border-radius: .45rem; background: #fff; }
	ul { display: grid; gap: 1.2rem 1rem; margin-top: 1.5rem; }
	img { width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 1rem; }
	figcaption { margin-top: 0.4rem; font-weight: 600; }
	@media (min-width: 560px) { ul { grid-template-columns: 1fr 1fr; } }
	@media (min-width: 960px) { ul { grid-template-columns: repeat(3, 1fr); } }
</style>
