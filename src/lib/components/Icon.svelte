<script lang="ts" module>
	const paths = {
		hari: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.1.9 1.8V16h5.4v-.4c0-.7.3-1.3.9-1.8A6 6 0 0 0 12 3Z',
		kegiatan: 'M4 6.5h16v13H4zM4 10.5h16M8 4v4M16 4v4',
		imsakiyah: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 7.5V12l3 2',
		infak: 'M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z',
		lokasi: 'M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11ZM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z',
		warga: 'M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.5a3 3 0 0 1 0 5.8M17.5 14.3c2.1.7 3.5 2.6 3.5 5.2',
		pesan: 'M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z',
		salin: 'M9 9h11v11H9zM5 15H4V4h11v1',
		cetak: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
		bagikan: 'M12 15V4M8 7.5 12 3.5l4 4M5 12v8h14v-8',
		cek: 'M5 12.5 10 17.5 19.5 7'
	} as const;
	export type IconName = keyof typeof paths;
</script>

<script lang="ts">
	let { name }: { name: IconName } = $props();
</script>

<svg viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>

<style>
	svg {
		flex: none;
		width: 1.4em;
		height: 1.4em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
