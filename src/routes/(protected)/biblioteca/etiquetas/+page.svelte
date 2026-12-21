<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '#lib/components/actions/Button.svelte';
	import IconAction from '#lib/components/actions/IconAction.svelte';
	import AsyncTableRows from '#lib/components/data/AsyncTableRows.svelte';
	import DataTable from '#lib/components/data/DataTable.svelte';
	import ChoiceGroup from '#lib/components/forms/ChoiceGroup.svelte';
	import Field from '#lib/components/forms/Field.svelte';
	import Radio from '#lib/components/forms/Radio.svelte';
	import TextInput from '#lib/components/forms/TextInput.svelte';
	import BookLabelSheet, {
		type BookLabel,
		type LabelOrientation,
	} from '#lib/components/labels/BookLabelSheet.svelte';
	import Card from '#lib/components/layout/Card.svelte';
	import Column from '#lib/components/layout/Column.svelte';
	import Columns from '#lib/components/layout/Columns.svelte';
	import PageHeader from '#lib/components/navigation/PageHeader.svelte';
	import { readFormSearchParams } from '#lib/forms/search-params.js';
	import { BOOK_SMALLINT_MAX, BOOK_TOMBO_MAX_LENGTH } from '#lib/validation/livro.js';

	const ORIENTATIONS: readonly { value: LabelOrientation; label: string }[] = [
		{ value: 'horizontal', label: 'Horizontal' },
		{ value: 'vertical', label: 'Vertical' },
	];

	const breadcrumb = [
		{ label: 'Biblioteca', href: resolve('biblioteca') },
		{ label: 'Etiquetas', href: resolve('biblioteca/etiquetas') },
	];
	let labels = $state.raw<BookLabel[]>([]);
	let orientation = $state<LabelOrientation>('horizontal');

	function addLabel(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
		event.preventDefault();
		const form = event.currentTarget;
		const { tombo, exemplar } = Object.fromEntries(readFormSearchParams(form));
		labels = [...labels, { tombo, exemplar: Number(exemplar) }];
		form.reset();
		form.querySelector<HTMLInputElement>('[name="tombo"]')?.focus();
	}

	const removeLabel = (removed: BookLabel) => {
		labels = labels.filter((label) => label !== removed);
	};
</script>

<PageHeader {breadcrumb} printTitle={false} title="Etiquetas" />

<Card element="form" class="flex flex-col gap-5" onsubmit={addLabel}>
	<Columns>
		<Column>
			<Field id="tombo" label="Tombo">
				{#snippet control({ describedBy, invalid })}
					<TextInput
						type="text"
						id="tombo"
						name="tombo"
						inputmode="numeric"
						autocomplete="off"
						required
						pattern="[0-9]+"
						maxlength={BOOK_TOMBO_MAX_LENGTH}
						title={`De 1 a ${BOOK_TOMBO_MAX_LENGTH} dígitos`}
						aria-describedby={describedBy}
						aria-invalid={invalid} />
				{/snippet}
			</Field>
		</Column>
		<Column>
			<Field id="exemplar" label="Exemplar">
				{#snippet control({ describedBy, invalid })}
					<TextInput
						type="number"
						id="exemplar"
						name="exemplar"
						required
						min="0"
						max={BOOK_SMALLINT_MAX}
						step="1"
						aria-describedby={describedBy}
						aria-invalid={invalid} />
				{/snippet}
			</Field>
		</Column>
	</Columns>
	<div>
		<Button type="submit" tone="primary" bold class="tablet:min-w-40">
			<i class="fa-solid fa-plus fa-fw" aria-hidden="true"></i>Adicionar
		</Button>
	</div>
</Card>

<div class="my-6 flex flex-col gap-5 print:hidden">
	<fieldset class="flex min-w-0 flex-col gap-1.5">
		<legend class="mb-1.5 text-sm font-medium text-ink-strong">Orientação</legend>
		<ChoiceGroup>
			{#each ORIENTATIONS as { value, label } (value)}
				<Radio
					id={`orientacao-${value}`}
					name="orientacao"
					{value}
					checked={orientation === value}
					onchange={() => (orientation = value)}>
					{label}
				</Radio>
			{/each}
		</ChoiceGroup>
	</fieldset>
	<p role="status">Total de etiquetas: {labels.length}</p>
	<div>
		<Button type="button" tone="primary" bold disabled={labels.length === 0} onclick={() => window.print()}>
			<i class="fa-solid fa-print fa-fw" aria-hidden="true"></i>Imprimir etiquetas
		</Button>
	</div>
</div>

<Card class="overflow-hidden print:hidden" padded={false}>
	<DataTable caption="Etiquetas adicionadas">
		{#snippet head()}
			<tr>
				<th>Tombo</th>
				<th>Exemplar</th>
				<th>Ações</th>
			</tr>
		{/snippet}
		<AsyncTableRows
			rows={labels}
			columns={3}
			emptyMessage="Nenhuma etiqueta adicionada."
			errorMessage="Não foi possível carregar as etiquetas.">
			{#snippet row(label)}
				<tr>
					<td>{label.tombo}</td>
					<td>{label.exemplar}</td>
					<td>
						<IconAction
							icon="fa-solid fa-trash-can"
							tone="danger"
							aria-label={`Remover etiqueta ${label.tombo} exemplar ${label.exemplar}`}
							onclick={() => removeLabel(label)} />
					</td>
				</tr>
			{/snippet}
		</AsyncTableRows>
	</DataTable>
</Card>

{#if labels.length > 0}
	<div class="hidden print:block">
		<BookLabelSheet {labels} {orientation} />
	</div>
{/if}
