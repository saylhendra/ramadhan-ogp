<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props {
		name: string;
		label: string;
		value: string;
		hint?: string;
		error?: string;
		type?: HTMLInputAttributes['type'];
		rows?: number;
		maxlength?: number;
		required?: boolean;
		inputmode?: HTMLInputAttributes['inputmode'];
	}
	let { name, label, value, hint, error, type = 'text', rows, maxlength, required = false, inputmode }: Props = $props();
	const common = $derived({
		id: name,
		name,
		maxlength,
		required,
		'aria-invalid': error ? ('true' as const) : undefined,
		'aria-describedby': [hint && `${name}-hint`, error && `${name}-galat`].filter(Boolean).join(' ') || undefined
	});
</script>

<div class="isian">
	<label for={name}>{label}{#if !required}{' '}<span>(boleh kosong)</span>{/if}</label>
	{#if hint}<small id="{name}-hint">{hint}</small>{/if}
	{#if rows}<textarea {...common} {rows} {value}></textarea>
	{:else}<input {...common} {type} {inputmode} {value} />{/if}
	{#if error}<p class="galat" id="{name}-galat">{error}</p>{/if}
</div>

<style>
	label span { font-weight: 400; color: var(--tinta-2); }
</style>
