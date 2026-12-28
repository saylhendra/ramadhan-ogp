<script lang="ts">
	let { kecil = false }: { kecil?: boolean } = $props();
</script>

<span class={['lentera', { kecil }]} aria-hidden="true">
	<span class="kait"></span>
	<span class="atap"></span>
	<span class="ruang">
		<span class="kaca">
			{#each [0, 1, 2, 3, 4, 5] as sisi (sisi)}
				<span class="sisi" style:--sisi={sisi}></span>
			{/each}
		</span>
	</span>
	<span class="alas"></span>
</span>

<style>
	.lentera {
		--logam: linear-gradient(100deg, #694225, #ebc77c 27%, #fff1ae 39%, #ae792f 59%, #5d3e26);
		display: inline-flex; flex-direction: column; align-items: center; position: relative;
		font-size: clamp(.7rem, 1.3vw, 1rem); transform-origin: top center;
		filter: drop-shadow(.15em .35em .3em #24210d59);
	}
	.lentera::before { content: ''; width: 2px; height: 1.35em; background: #966e36; }
	.kait { width: .8em; height: 1em; border: .15em solid #9a763e; border-radius: 55%; }
	.atap { width: 3.2em; height: 1.15em; background: var(--logam); clip-path: polygon(47% 0, 53% 0, 97% 75%, 100% 100%, 0 100%, 3% 75%); }
	.ruang { display: grid; justify-items: center; width: 3.2em; perspective: 18em; }
	.kaca { position: relative; width: 1.55em; height: 3.6em; transform-style: preserve-3d; transform: rotateY(-12deg); }
	.sisi {
		position: absolute; inset: 0; border: .12em solid #af803c; border-block-width: .2em;
		border-radius: 45% 45% .15em .15em / 19% 19% .15em .15em;
		background: radial-gradient(ellipse at 50% 66%, #fff9ca 6%, #ffe68c 30%, #e9a948 69%, #986424);
		transform: rotateY(calc(var(--sisi) * 60deg)) translateZ(1.34em); backface-visibility: hidden;
	}
	.sisi::after { content: ''; position: absolute; inset: 16% 14%; border: 1px solid #b4773099; border-radius: 50% 50% 15% 15%; }
	.alas { width: 3.2em; height: .8em; background: var(--logam); clip-path: polygon(0 0,100% 0,98% 42%,57% 77%,50% 100%,43% 77%,2% 42%); }
	.kecil { font-size: clamp(.48rem, .85vw, .72rem); }
	@media (prefers-reduced-motion: no-preference) {
		.lentera { transition: transform .4s ease; }
		:global(.pintasan-lampu:is(:hover,:focus-visible)) .lentera { transform: rotate(6deg); }
		:global(.pintasan-lampu:is(:hover,:focus-visible)) .kecil { transform: rotate(-4deg); }
	}
</style>
