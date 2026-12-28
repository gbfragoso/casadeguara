// @vitest-environment happy-dom
import { flushSync } from 'svelte';
import { describe, expect, it, vi } from 'vitest';

import Page from '../../../../../../src/routes/(protected)/secretaria/cadastros/+page.svelte';
import { getElement, renderComponent } from '../../../../lib/components/support/render-component.js';

vi.mock('$app/forms', () => ({ enhance: vi.fn() }));

describe('secretaria registration list interaction', () => {
	it('submits the filters edited after a previous search', async () => {
		const target = await renderComponent(Page, {
			form: { cadastros: [], values: { nome: 'MARIA', trabalhadores: 'false', foto: '' } },
		});
		const name = getElement(target, 'input[name="nome"]', HTMLInputElement);
		const workersOnly = getElement(target, 'input[type="checkbox"][name="trabalhadores"]', HTMLInputElement);
		const photo = getElement(target, 'select[name="foto"]', HTMLSelectElement);

		name.value = 'JOSÉ';
		name.dispatchEvent(new Event('input', { bubbles: true }));
		workersOnly.click();
		photo.value = 'sem';
		photo.dispatchEvent(new Event('change', { bubbles: true }));
		flushSync();

		const submitted = new FormData(getElement(target, 'form', HTMLFormElement));
		expect(submitted.get('nome')).toBe('JOSÉ');
		expect(submitted.getAll('trabalhadores')).toEqual(['false', 'true']);
		expect(submitted.get('foto')).toBe('sem');
	});

	it("opens each person's own numbers from their WhatsApp icon", async () => {
		const flags = { trab: true, frequencia: false, desencarnado: false, amigoFraterno: false };
		const target = await renderComponent(Page, {
			form: {
				cadastros: [
					{ ...flags, idleitor: 4, nome: 'MARIA', telefone: '7933333333', celular: null },
					{ ...flags, idleitor: 5, nome: 'JOSÉ', telefone: null, celular: '79999999999' },
				],
				values: { nome: '', trabalhadores: 'false', foto: '' },
			},
		});

		const numbersOf = (name: string) => {
			const icon = getElement(target, `button[aria-label="Mostrar WhatsApp de ${name}"]`, HTMLButtonElement);
			return document.getElementById(icon.getAttribute('popovertarget') ?? '')?.textContent.trim();
		};

		expect(numbersOf('MARIA')).toBe('(79) 3333-3333');
		expect(numbersOf('JOSÉ')).toBe('(79) 99999-9999');
	});
});
