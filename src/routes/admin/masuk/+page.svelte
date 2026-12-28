<script lang="ts">
	import { enhance } from '$app/forms';
	let { data, form } = $props();
	let busy = $state(false);
	const wait = enhance(() => {
		busy = true;
		return async ({ update }) => {
			await update({ reset: false });
			busy = false;
		};
	});
</script>

<section class="kartu">
	<h1>Masuk admin</h1>
	{#if !data.ready}
		<p class="pesan">Login admin belum disiapkan di server. Lihat bagian “Menyiapkan admin” di README.</p>
	{:else if data.waiting}
		<p>Bila email Anda terdaftar, kode 6 angka sudah dikirim. Kode berlaku 10 menit. Belum masuk? Periksa folder Spam.</p>
		<form method="POST" action="?/periksa" {@attach wait}>
			<div class="isian">
				<label for="kode">Kode dari email</label>
				<!-- svelte-ignore a11y_autofocus -->
				<input id="kode" name="kode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]*" maxlength="7" required autofocus />
			</div>
			<button class="tombol" disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
		</form>
		<form method="POST" action="?/ulang"><button class="tombol garis">Minta kode baru atau ganti email</button></form>
	{:else}
		<p>Masukkan email admin. Kami kirim kode 6 angka ke Gmail Anda.</p>
		<form method="POST" action="?/kirim" {@attach wait}>
			<div class="isian">
				<label for="email">Email</label>
				<input id="email" name="email" type="email" autocomplete="email" required />
			</div>
			<button class="tombol" disabled={busy}>{busy ? 'Mengirim…' : 'Kirim kode'}</button>
		</form>
	{/if}
	{#if form?.message}<p class="pesan salah" role="alert">{form.message}</p>{/if}
</section>

<style>
	section { max-width: 28rem; margin: 1rem auto; }
	form { display: grid; gap: 0.9rem; margin-top: 1.1rem; }
	p { margin-top: 0.5rem; }
	#kode { font-family: var(--judul); font-size: 2rem; letter-spacing: 0.25em; text-align: center; }
</style>
