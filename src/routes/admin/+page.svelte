<script lang="ts">
	import { page } from '$app/state';
	import { groups } from '#lib/events.ts';
	import { whenLabel } from '#lib/schedule.ts';

	let { data } = $props();
	const messages: Record<string, string> = {
		tambah: 'Kegiatan ditambahkan.',
		ubah: 'Perubahan disimpan.',
		hapus: 'Kegiatan dihapus.'
	};
	const saved = $derived(messages[page.url.searchParams.get('pesan') ?? '']);
	const time = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
</script>

<div class="kepala">
	<h1>Kegiatan</h1>
	<a class="tombol" href="/admin/kegiatan/baru">Tambah kegiatan</a>
</div>
{#if saved}<p class="pesan baik" role="status">{saved} Halaman warga menyesuaikan dalam sekitar 1 menit.</p>{/if}

<ul class="daftar">
	{#each data.events as e (e.id)}
		<li>
			<a href="/admin/kegiatan/{e.id}">
				<strong>{e.title}</strong>
				<span>{whenLabel(e)}, {e.time}</span>
				<span class="tanda">
					<span>{groups[e.group]}</span>
					{#if !e.published}<span class="lencana">Disembunyikan</span>{/if}
					{#if e.pending || e.altDate}<span class="lencana">Belum pasti</span>{/if}
				</span>
			</a>
		</li>
	{:else}
		<li class="kartu">Belum ada kegiatan. Tekan “Tambah kegiatan” untuk memulai.</li>
	{/each}
</ul>

<h2>Riwayat perubahan</h2>
<ul class="riwayat">
	{#each data.history as h (h.id)}
		<li><strong>{h.action}: {h.label}</strong><span>{h.email}, {time.format(h.at)} WIB</span></li>
	{:else}
		<li>Belum ada perubahan.</li>
	{/each}
</ul>

<style>
	.kepala { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; }
	.daftar { display: grid; gap: 0.6rem; margin-top: 1.2rem; }
	.daftar a { display: grid; gap: 0.15rem; padding: 0.9rem 1.1rem; border-radius: 0.9rem; background: var(--putih); color: var(--tinta); text-decoration: none; border: 2px solid transparent; }
	.daftar a:hover { border-color: var(--tautan); }
	.daftar strong { font-size: 1.1rem; color: var(--tautan); }
	.tanda { display: flex; flex-wrap: wrap; gap: 0.5rem; color: var(--tinta-2); font-size: 0.95rem; }
	h2 { margin-top: 2.5rem; font-size: 1.4rem; }
	.riwayat { display: grid; gap: 0.6rem; margin-top: 0.8rem; }
	.riwayat li { display: grid; overflow-wrap: anywhere; }
	.riwayat span { font-size: 0.92rem; color: var(--tinta-2); }
</style>
