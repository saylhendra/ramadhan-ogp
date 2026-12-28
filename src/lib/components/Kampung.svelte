<script lang="ts">
	/** Siluet gang perumahan dengan untaian lampu, mengikuti foto Ramadhan OGP. */
	const base = 210;
	const houses = [
		[-30, 190, 78, 46], [172, 150, 62, 40], [336, 176, 84, 48], [980, 170, 80, 46],
		[1164, 150, 60, 42], [1328, 180, 86, 48], [1522, 140, 64, 40]
	];
	const colors = ['#ffb84a', '#ff8f7a', '#8fb6ff', '#eaa0d5'];
	const spans = [[70, 96, 420, 92, 70], [420, 92, 640, 78, 44], [640, 78, 860, 78, 34], [860, 78, 1240, 96, 66], [1240, 96, 1600, 84, 64]];
	const bulbs = spans.flatMap(([x1, y1, x2, y2, sag]) => {
		const n = Math.round((x2 - x1) / 36);
		return Array.from({ length: n }, (_, i) => {
			const t = (i + 0.5) / n;
			return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t + sag * 2 * t * (1 - t) + 4 };
		});
	});
</script>

<svg viewBox="0 0 1600 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<g fill="#12132b">
		{#each houses as [x, w, h, roof] (x)}
			<path d="M{x} {base}V{base - h}H{x + w}V{base}ZM{x - 14} {base - h + 2}L{x + w / 2} {base - h - roof}L{x + w + 14} {base - h + 2}Z" />
		{/each}
		<path d="M636 210V78h22v132ZM842 210V78h22v132ZM650 96Q750 10 850 96L850 106Q750 24 650 106Z" />
		<path d="M0 198H1600V210H0Z" />
		<path d="M560 210c-6-40-4-64 2-84c-22 0-36 10-44 26c4-24 20-38 42-38c-10-12-24-16-40-12c16-14 40-10 50 6c8-18 28-24 46-14c-16 0-30 6-36 20c20-2 36 8 42 28c-12-14-26-20-42-18c-6 22-8 48-6 86Z" />
	</g>
	<g fill="#ffb84a" opacity="0.85">
		{#each houses as [x, w, h] (x)}
			<rect x={x + w * 0.22} y={base - h * 0.68} width="20" height="24" rx="2" />
			<rect x={x + w * 0.62} y={base - h * 0.68} width="20" height="24" rx="2" />
		{/each}
	</g>
	<g fill="none" stroke="#12132b" stroke-width="2">
		{#each spans as [x1, y1, x2, y2, sag] (x1)}
			<path d="M{x1} {y1}Q{(x1 + x2) / 2} {(y1 + y2) / 2 + sag} {x2} {y2}" />
		{/each}
	</g>
	{#each bulbs as b, i (i)}
		<circle cx={b.x} cy={b.y} r="9" fill={colors[i % 4]} opacity="0.22" />
		<circle cx={b.x} cy={b.y} r="4.2" fill={colors[i % 4]} />
	{/each}
</svg>

<style>
	svg { width: 100%; height: clamp(7rem, 15vw, 13rem); }
</style>
