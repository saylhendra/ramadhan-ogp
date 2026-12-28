<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import Isian from '#lib/components/Isian.svelte';
	import { formatPhone, rupiah } from '#lib/config.ts';

	let { data, form } = $props();
	const s = $derived(data.settings);
	const errors = $derived<Record<string, string>>(form?.errors ?? {});
	const dots = (n: number) => rupiah(n).slice(2);

	let rows = $state(untrack(() => data.settings.budget.map((b) => ({ label: b.label, amount: dots(b.amount) }))));
	const total = $derived(rows.reduce((n, r) => n + (Number(r.amount.replace(/\D/g, '')) || 0), 0));
	let busy = $state(false);
	const save = enhance(() => {
		busy = true;
		return async ({ update, result }) => {
			await update({ reset: false, refreshAll: result.type === 'success' });
			busy = false;
			document.querySelector<HTMLElement>('[aria-invalid="true"], .pesan')?.focus();
		};
	});
</script>

<h1>Pengaturan</h1>
{#if form?.message}<p class={['pesan', form.saved ? 'baik' : 'salah']} role="alert" tabindex="-1">{form.message}</p>{/if}

<form method="POST" {@attach save}>
	<input type="hidden" name="version" value={data.version} />

	<section class="kartu">
		<h2>Pengumuman dan tema</h2>
		<Isian name="notice" label="Pengumuman" hint="Tampil paling atas di halaman warga. Kosongkan bila tidak ada." value={s.notice} error={errors.notice} rows={2} maxlength={200} />
		<Isian name="theme" label="Tema Ramadhan" value={s.theme} error={errors.theme} maxlength={120} required />
	</section>

	<section class="kartu">
		<h2>Tanggal Ramadhan</h2>
		<div class="dua">
			<Isian name="start" type="date" label="1 Ramadhan 1448 H" value={s.ramadhan.start} error={errors.start} required />
			<div class="isian">
				<label for="days">Jumlah hari puasa</label>
				<select id="days" name="days" value={String(s.ramadhan.days)}><option value="29">29 hari</option><option value="30">30 hari</option></select>
				{#if errors.days}<p class="galat">{errors.days}</p>{/if}
			</div>
		</div>
		<label class="centang"><input type="checkbox" name="isbatConfirmed" checked={s.ramadhan.isbatConfirmed} />Sudah sesuai hasil sidang isbat</label>
	</section>

	<section class="kartu">
		<h2>Infak</h2>
		<p class="pesan">Periksa nomor rekening dua kali. Setiap perubahan rekening dikirim ke email semua admin.</p>
		<Isian name="bank" label="Nama bank" value={s.donation.bank} error={errors.bank} maxlength={80} required />
		<div class="dua">
			<Isian name="accountNumber" label="Nomor rekening" value={s.donation.accountNumber} error={errors.accountNumber} inputmode="numeric" maxlength={30} required />
			<Isian name="accountName" label="Atas nama" value={s.donation.accountName} error={errors.accountName} maxlength={80} required />
		</div>
		<Isian name="story" label="Penjelasan untuk warga" value={s.donation.story} error={errors.story} rows={6} maxlength={1000} required />
		<div class="dua">
			<Isian name="collectedAmount" label="Dana terkumpul (Rp)" hint="Kosongkan bila bendahara belum merilis." value={s.donation.collected ? dots(s.donation.collected.amount) : ''} error={errors.collectedAmount} inputmode="numeric" />
			<Isian name="collectedAsOf" type="date" label="Per tanggal" hint="Wajib bila dana terkumpul diisi." value={s.donation.collected?.asOf ?? ''} error={errors.collectedAsOf} />
		</div>

		<fieldset>
			<legend>Rencana penggunaan dana</legend>
			{#each rows as row, i (row)}
				<div class="baris">
					<input name="budgetLabel" aria-label="Nama anggaran baris {i + 1}" bind:value={row.label} maxlength="80" />
					<input name="budgetAmount" aria-label="Jumlah rupiah baris {i + 1}" bind:value={row.amount} inputmode="numeric" />
					<button type="button" onclick={() => rows.splice(i, 1)}>Hapus<span class="sr"> baris {i + 1}</span></button>
				</div>
			{/each}
			{#if errors.budget}<p class="galat">{errors.budget}</p>{/if}
			<button type="button" class="tombol garis" onclick={() => rows.push({ label: '', amount: '' })}>Tambah baris</button>
			<p>Total kebutuhan dana: <strong>{rupiah(total)}</strong></p>
		</fieldset>
	</section>

	<section class="kartu">
		<h2>Lokasi dan kontak</h2>
		<Isian name="mosque" label="Nama masjid" value={s.mosque} error={errors.mosque} maxlength={120} required />
		<Isian name="address" label="Alamat" value={s.address} error={errors.address} rows={3} maxlength={300} required />
		<Isian name="phone" label="WhatsApp sekretariat" hint="Nomor sekretariat, bukan nomor pribadi. Nomor ini tampil untuk umum." value={formatPhone(s.phone)} error={errors.phone} inputmode="tel" required />
	</section>

	<div class="simpan"><button class="tombol" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan semua pengaturan'}</button></div>
</form>

<style>
	form { display: grid; gap: 1.2rem; max-width: 50rem; margin-top: 1rem; }
	section { display: grid; gap: 1.1rem; }
	section .pesan { margin: 0; }
	h2 { font-size: 1.4rem; }
	fieldset { display: grid; gap: 0.7rem; min-width: 0; margin: 0; padding: 1rem; border: 1px solid var(--garis); border-radius: 0.8rem; }
	legend { padding-inline: 0.4rem; font-weight: 650; }
	.baris { display: grid; grid-template-columns: 1fr auto; gap: 0.4rem 0.5rem; padding-bottom: 0.7rem; border-bottom: 1px solid var(--garis); }
	.baris input:first-child { grid-column: 1 / -1; }
	.baris button { min-height: 2.75rem; padding: 0 0.7rem; border: 0; background: none; color: #b3261e; font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; }
	fieldset .tombol { justify-self: start; }
	.simpan { position: sticky; bottom: 0; padding-block: 0.8rem; background: var(--kertas); }
	.simpan .tombol { width: 100%; }
	@media (min-width: 640px) {
		.baris { grid-template-columns: 1fr 11rem auto; padding-bottom: 0; border: 0; }
		.baris input:first-child { grid-column: auto; }
	}
</style>
