<script lang="ts">
	import { enhance } from '$app/forms';
	import Isian from '#lib/components/Isian.svelte';
	import { groups } from '#lib/events.ts';

	let { data, form } = $props();
	const errors = $derived<Record<string, string>>(form?.errors ?? {});
	/** Setelah gagal simpan, tampilkan lagi ketikan admin, bukan isi lama. */
	const v = $derived<Record<string, string>>(
		form?.values ?? Object.fromEntries(Object.entries(data.event).map(([k, x]) => [k, String(x)]))
	);
	const published = $derived(form?.values ? form.values.published === 'on' : data.event.published);
	let busy = $state(false);
	const save = enhance(() => {
		busy = true;
		return async ({ update, result }) => {
			await update({ reset: false });
			busy = false;
			if (result.type === 'failure') document.querySelector<HTMLElement>('[aria-invalid="true"], .pesan.salah')?.focus();
		};
	});
</script>

<p><a class="kembali" href="/admin">Kembali ke daftar</a></p>
<h1>{data.isNew ? 'Tambah kegiatan' : data.event.title}</h1>
{#if form?.message}<p class="pesan salah" role="alert" tabindex="-1">{form.message}</p>{/if}

<form class="kartu" method="POST" action="?/simpan" {@attach save}>
	<input type="hidden" name="version" value={data.event.version} />
	<Isian name="title" label="Nama kegiatan" value={v.title} error={errors.title} maxlength={80} required />
	<div class="isian">
		<label for="group">Jenis kegiatan</label>
		<select id="group" name="group" required value={v.group} aria-invalid={errors.group ? 'true' : undefined}>
			<option value="" disabled>Pilih jenis</option>
			{#each Object.entries(groups) as [key, label] (key)}<option value={key}>{label}</option>{/each}
		</select>
		{#if errors.group}<p class="galat">{errors.group}</p>{/if}
	</div>
	<Isian name="summary" label="Penjelasan singkat" value={v.summary} error={errors.summary} rows={3} maxlength={400} required />
	<Isian name="detail" label="Penjelasan lengkap" hint="Hanya tampil di halaman detail kegiatan. Misalnya susunan acara, pengisi, atau yang perlu dibawa. Baris baru ikut tampil." value={v.detail} error={errors.detail} rows={8} maxlength={2000} />

	<div class="dua">
		<Isian name="start" type="date" label="Tanggal mulai" value={v.start} error={errors.start} required />
		<Isian name="end" type="date" label="Tanggal selesai" value={v.end} error={errors.end} />
	</div>
	<Isian name="altDate" type="date" label="Pilihan tanggal kedua" hint="Isi hanya bila tanggal belum diputuskan, misalnya “24 atau 31 Januari”. Kosongkan lagi setelah pasti." value={v.altDate} error={errors.altDate} />
	<Isian name="time" label="Tulisan waktu untuk warga" hint="Contoh: “Pukul 07.00 WIB sampai selesai”, “Setiap malam, ba’da Isya”, atau “Jam menyusul”." value={v.time} error={errors.time} maxlength={80} required />
	<div class="dua">
		<Isian name="startTime" type="time" label="Jam mulai" hint="Untuk tombol “Simpan ke kalender”." value={v.startTime} error={errors.startTime} />
		<Isian name="endTime" type="time" label="Jam selesai" hint="Dalam WIB." value={v.endTime} error={errors.endTime} />
	</div>
	<Isian name="place" label="Tempat" value={v.place} error={errors.place} maxlength={120} required />
	<Isian name="audience" label="Untuk siapa" value={v.audience} error={errors.audience} maxlength={120} required />
	<Isian name="pending" label="Yang belum diputuskan" hint="Tampil dengan tanda kuning. Kosongkan bila semuanya sudah pasti." value={v.pending} error={errors.pending} rows={2} maxlength={200} />

	<fieldset>
		<legend>Tombol WhatsApp ke sekretariat</legend>
		<Isian name="contactLabel" label="Tulisan tombol" value={v.contactLabel} error={errors.contactLabel} maxlength={40} />
		<Isian name="contactMessage" label="Pesan yang sudah terisi" value={v.contactMessage} error={errors.contactMessage} rows={2} maxlength={300} />
	</fieldset>

	<label class="centang"><input type="checkbox" name="published" checked={published} />Tampilkan di halaman warga</label>
	<button class="tombol" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
</form>

{#if !data.isNew}
	<details>
		<summary>Hapus kegiatan ini</summary>
		<p>Kegiatan hilang dari situs dan daftar admin. Bila hanya ingin menyembunyikannya sementara, hapus centang “Tampilkan di halaman warga”.</p>
		<form method="POST" action="?/hapus">
			<input type="hidden" name="version" value={data.event.version} />
			<button class="tombol hapus">Ya, hapus “{data.event.title}”</button>
		</form>
	</details>
{/if}

<style>
	.kembali { display: inline-block; padding-block: 0.5rem; }
	.kartu { display: grid; gap: 1.2rem; max-width: 46rem; margin-top: 1rem; }
	fieldset { display: grid; gap: 1rem; margin: 0; padding: 1rem; border: 1px solid var(--garis); border-radius: 0.8rem; }
	legend { padding-inline: 0.4rem; font-weight: 650; }
	details { max-width: 46rem; margin-top: 1.5rem; }
	summary { padding-block: 0.6rem; cursor: pointer; color: #b3261e; font-weight: 650; }
	details form { margin-top: 0.8rem; }
	.hapus { background: #b3261e; color: #fff; }
	.hapus:hover { background: #8c1d18; }
</style>
