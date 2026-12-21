<script lang="ts" module>
	export type BookLabel = { tombo: string; exemplar: number };
	export type LabelOrientation = 'horizontal' | 'vertical';
</script>

<script lang="ts">
	type Props = { labels: readonly BookLabel[]; orientation: LabelOrientation };

	let { labels, orientation }: Props = $props();
</script>

<ul class="folha" aria-label="Etiquetas para impressão" data-orientation={orientation}>
	{#each labels as label (label)}
		<li class="etiqueta">
			<strong class="tombo">{label.tombo}</strong>
			<span>{`Ex: ${label.exemplar}`}</span>
		</li>
	{/each}
</ul>

<style>
	.folha {
		display: flex;
		flex-wrap: wrap;
	}

	.etiqueta {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		inline-size: 30mm;
		block-size: 15mm;
		margin: 0 -1px -1px 0; /* sobrepõe as bordas vizinhas: um só corte */
		border: 1px dashed var(--color-black);
		color: var(--color-black);
		background-color: var(--color-white);
		font-size: 9pt;
		line-height: 1;
		break-inside: avoid;
	}

	.folha[data-orientation='vertical'] .etiqueta {
		writing-mode: vertical-rl;
	}

	.tombo {
		font-size: 16pt;
	}
</style>
