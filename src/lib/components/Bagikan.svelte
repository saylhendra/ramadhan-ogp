<script lang="ts">
	import Icon from './Icon.svelte';

	let { title, text, label }: { title: string; text: string; label: string } = $props();
	let shared = $state('');

	async function share() {
		const url = location.origin + location.pathname;
		if (navigator.share) {
			try {
				await navigator.share({ title, text, url });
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

<button type="button" class="tombol garis" onclick={share}><Icon name="bagikan" />{label}</button>
<p aria-live="polite">{shared}</p>
