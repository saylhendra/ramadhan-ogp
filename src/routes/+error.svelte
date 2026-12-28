<script lang="ts">
	import { page } from '$app/state';
</script>

<main class="lebar">
	<h1>{page.status === 404 ? 'Halaman tidak ditemukan' : 'Halaman belum bisa dibuka'}</h1>
	<p>{page.status < 500 ? page.error?.message : 'Coba muat ulang beberapa saat lagi.'}</p>
	<p><a class="tombol" href="/">Ke halaman utama</a></p>
</main>

<style>
	main { padding-block: 4rem; }
	p { margin-top: 1rem; }
</style>
