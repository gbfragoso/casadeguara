// @vitest-environment happy-dom
import { tick } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Page from '../../../../../../src/routes/(protected)/biblioteca/etiquetas/+page.svelte';
import { getElement, renderComponent } from '../../../../lib/components/support/render-component.js';

const SHEET = 'ul[aria-label="Etiquetas para impressão"]';

const readText = (element: Element) => element.textContent?.replace(/\s+/g, ' ').trim();

const getInput = (target: HTMLElement, name: string) => getElement(target, `[name="${name}"]`, HTMLInputElement);

const findButton = (target: HTMLElement, text: string) => {
	const button = [...target.querySelectorAll('button')].find((control) => readText(control) === text);
	if (!button) throw new Error(`Botão não encontrado: ${text}`);
	return button;
};

const addLabel = async (target: HTMLElement, tombo: string, exemplar: string) => {
	getInput(target, 'tombo').value = tombo;
	getInput(target, 'exemplar').value = exemplar;
	findButton(target, 'Adicionar').click();
	await tick();
};

const readRemoveButtons = (target: HTMLElement) => [
	...target.querySelectorAll<HTMLButtonElement>('button[aria-label^="Remover etiqueta"]'),
];

const readListed = (target: HTMLElement) =>
	readRemoveButtons(target).map((button) => [...(button.closest('tr')?.cells ?? [])].slice(0, 2).map(readText));

const readSheet = (target: HTMLElement) => [...target.querySelectorAll(`${SHEET} > li`)].map(readText);

describe('etiquetas page', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('TU-01 adds the label to the list and the sheet, keeping leading zeros', async () => {
		const target = await renderComponent(Page, {});

		await addLabel(target, '00123', '2');

		expect(readListed(target)).toEqual([['00123', '2']]);
		expect(readSheet(target)).toEqual(['00123 Ex: 2']);
	});

	it('TU-01 clears the fields and focuses the tombo for the next label', async () => {
		const target = await renderComponent(Page, {});

		await addLabel(target, '00123', '2');

		expect(getInput(target, 'tombo').value).toBe('');
		expect(getInput(target, 'exemplar').value).toBe('');
		expect(document.activeElement).toBe(getInput(target, 'tombo'));
	});

	it.each([
		{ reason: 'an empty tombo', tombo: '', exemplar: '1' },
		{ reason: 'a tombo with letters', tombo: '12A', exemplar: '1' },
		{ reason: 'an empty exemplar', tombo: '123', exemplar: '' },
		{ reason: 'a negative exemplar', tombo: '123', exemplar: '-1' },
		{ reason: 'a decimal exemplar', tombo: '123', exemplar: '1.5' },
	])('TU-02 rejects $reason', async ({ tombo, exemplar }) => {
		const target = await renderComponent(Page, {});

		await addLabel(target, tombo, exemplar);

		expect(readListed(target)).toEqual([]);
		expect(target.querySelector(SHEET)).toBeNull();
	});

	it('TU-03 accepts the exemplar 0', async () => {
		const target = await renderComponent(Page, {});

		await addLabel(target, '123', '0');

		expect(readSheet(target)).toEqual(['123 Ex: 0']);
	});

	it('TU-04 removes only the chosen label, even with an identical one', async () => {
		const target = await renderComponent(Page, {});
		await addLabel(target, '123', '1');
		await addLabel(target, '456', '1');
		await addLabel(target, '123', '1');

		readRemoveButtons(target)[2].click();
		await tick();

		expect(readSheet(target)).toEqual(['123 Ex: 1', '456 Ex: 1']);
	});

	it('TU-05 keeps printing disabled and the sheet absent before any label', async () => {
		const target = await renderComponent(Page, {});

		expect(findButton(target, 'Imprimir etiquetas').disabled).toBe(true);
		expect(target.querySelector(SHEET)).toBeNull();
	});

	it('TU-05 disables printing and drops the sheet after the last label is removed', async () => {
		const target = await renderComponent(Page, {});
		await addLabel(target, '123', '1');

		readRemoveButtons(target)[0].click();
		await tick();

		expect(findButton(target, 'Imprimir etiquetas').disabled).toBe(true);
		expect(target.querySelector(SHEET)).toBeNull();
	});

	it('TU-06 opens the print dialog when there are labels', async () => {
		const print = vi.fn();
		vi.stubGlobal('print', print);
		const target = await renderComponent(Page, {});
		await addLabel(target, '123', '1');

		findButton(target, 'Imprimir etiquetas').click();

		expect(print).toHaveBeenCalledOnce();
	});

	it('TU-07 switches the sheet between horizontal and vertical', async () => {
		const target = await renderComponent(Page, {});
		await addLabel(target, '123', '1');
		const readOrientation = () => getElement(target, SHEET, HTMLElement).dataset.orientation;
		const initial = readOrientation();

		getElement(target, '#orientacao-vertical', HTMLInputElement).click();
		await tick();
		const vertical = readOrientation();
		getElement(target, '#orientacao-horizontal', HTMLInputElement).click();
		await tick();

		expect([initial, vertical, readOrientation()]).toEqual(['horizontal', 'vertical', 'horizontal']);
	});
});
