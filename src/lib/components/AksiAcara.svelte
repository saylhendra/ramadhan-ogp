<script lang="ts">
	import { waLink } from '#lib/config.ts';
	import type { RamadhanEvent } from '#lib/events.ts';
	import { toIcs } from '#lib/ics.ts';
	import Icon from './Icon.svelte';

	/** Tombol kalender dan WhatsApp satu acara. Pemanggil menyembunyikannya bila acara sudah selesai. */
	let { event, phone }: { event: RamadhanEvent; phone: string } = $props();

	function saveToCalendar() {
		const ics = toIcs(event, new Date());
		if (!ics) return;
		const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = `${event.id}-ramadhan-1448h.ics`;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
	}
</script>

{#if !event.altDate}
	<button type="button" class="tombol garis" onclick={saveToCalendar}>
		<Icon name="kegiatan" />Simpan ke kalender<span class="sr">: {event.title}</span>
	</button>
{/if}
{#if event.contactLabel}
	<a class="tombol garis" href={waLink(phone, event.contactMessage)} target="_blank" rel="noopener noreferrer">
		<Icon name="pesan" />{event.contactLabel}
	</a>
{/if}
