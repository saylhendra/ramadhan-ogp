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
</script>

<section class="bagian" id="galeri">
	<div class="lebar">
		<h2>Suasana Ramadhan sebelumnya</h2>
		<ul>
			{#each photos as p (p.src)}
				<li>
					<figure>
						<img src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" />
						<figcaption>{p.text}</figcaption>
					</figure>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	ul { display: grid; gap: 1.2rem 1rem; margin-top: 1.5rem; }
	img { width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 1rem; }
	figcaption { margin-top: 0.4rem; font-weight: 600; }
	@media (min-width: 560px) { ul { grid-template-columns: 1fr 1fr; } }
	@media (min-width: 960px) { ul { grid-template-columns: repeat(3, 1fr); } }
</style>
