import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';

import { updateCadastroFlag } from '../../../../../../src/lib/cadastros/flags';
import Page from '../../../../../../src/routes/(protected)/secretaria/cadastros/+page.svelte';
import {
	getRenderedAnchor,
	getRenderedInput,
	getRenderedSelect,
	parseRenderedBody,
} from '../../../../support/rendered-document';

const CADASTRO = {
	idleitor: 4,
	nome: 'MARIA',
	trab: true,
	frequencia: false,
	desencarnado: false,
	amigoFraterno: false,
	telefone: null,
	celular: null,
};

const renderActions = (phones: { telefone: string | null; celular: string | null }) => {
	const form = { cadastros: [{ ...CADASTRO, ...phones }], values: { nome: '', trabalhadores: 'false', foto: '' } };
	const document = parseRenderedBody(render(Page, { props: { form } }).body);

	const links = [...document.querySelectorAll('tbody a')].map((link) => ({
		label: link.getAttribute('aria-label'),
		text: link.textContent.trim(),
		href: link.getAttribute('href'),
		target: link.getAttribute('target'),
	}));
	const menus = [...document.querySelectorAll('tbody button[popovertarget]')].map((toggle) => ({
		label: toggle.getAttribute('aria-label'),
		links: document.querySelectorAll(`[id="${toggle.getAttribute('popovertarget')}"][popover] a`).length,
	}));

	return { links, menus };
};

describe('secretaria registration list page', () => {
	it('retains search values and renders accessible errors, empty states, and results', () => {
		const { body: invalidBody } = render(Page, {
			props: {
				form: {
					values: { nome: 'Maria', trabalhadores: 'true', foto: '' },
					errors: { nome: ['Nome inválido.'] },
				},
			},
		});
		const { body: emptyBody } = render(Page, {
			props: { form: { cadastros: [], values: { nome: '', trabalhadores: 'false', foto: '' } } },
		});
		const { body: resultsBody } = render(Page, {
			props: {
				form: {
					cadastros: [
						{
							idleitor: 4,
							nome: 'MARIA',
							trab: true,
							frequencia: false,
							desencarnado: false,
							amigoFraterno: false,
							telefone: null,
							celular: null,
						},
					],
					values: { nome: '', trabalhadores: 'false', foto: '' },
				},
			},
		});
		const invalid = parseRenderedBody(invalidBody);
		const empty = parseRenderedBody(emptyBody);
		const results = parseRenderedBody(resultsBody);

		expect(getRenderedInput(invalid, 'input[name="nome"]').value).toBe('Maria');
		expect(getRenderedInput(invalid, 'input[type="checkbox"][name="trabalhadores"]').checked).toBe(true);
		expect(getRenderedInput(invalid, 'input[name="nome"]').getAttribute('aria-describedby')).toBe('nome-errors');
		expect(invalid.querySelector('#nome-errors')?.textContent).toContain('Nome inválido.');
		expect(empty.body.textContent).toContain('Nenhum cadastro encontrado.');
		expect(getRenderedInput(results, 'input[aria-label="Marcar MARIA como trabalhador"]').checked).toBe(true);
		expect(getRenderedAnchor(results, 'tbody a').getAttribute('aria-label')).toBe('Editar cadastro de MARIA');
	});

	it('shows the search form without results before the first search', () => {
		const document = parseRenderedBody(render(Page, { props: { form: null } }).body);

		expect(getRenderedInput(document, 'input[name="nome"]').value).toBe('');
		expect(document.querySelector('table')).toBeNull();
	});

	it('associates a workers filter error with its checkbox', () => {
		const { body } = render(Page, {
			props: {
				form: {
					values: { nome: '', trabalhadores: 'x', foto: '' },
					errors: { trabalhadores: ['Filtro inválido.'] },
				},
			},
		});
		const document = parseRenderedBody(body);

		const checkbox = getRenderedInput(document, 'input[type="checkbox"][name="trabalhadores"]');

		expect(checkbox.getAttribute('aria-invalid')).toBe('true');
		const description = document.getElementById(checkbox.getAttribute('aria-describedby') ?? '');
		expect(description?.textContent).toContain('Filtro inválido.');
	});

	it('keeps a single element for the name error description', () => {
		const { body } = render(Page, {
			props: {
				form: { values: { nome: '', trabalhadores: 'false', foto: '' }, errors: { nome: ['Nome inválido.'] } },
			},
		});
		const document = parseRenderedBody(body);

		expect(document.querySelectorAll('#nome-errors')).toHaveLength(1);
	});

	it('offers every photo option and selects "Todos" before the first search', () => {
		const document = parseRenderedBody(render(Page, { props: { form: null } }).body);

		const select = getRenderedSelect(document, '#foto');

		expect([...select.options].map(({ value, text }) => [value, text])).toEqual([
			['', 'Todos'],
			['com', 'Com foto'],
			['sem', 'Sem foto'],
		]);
		expect(document.querySelector('#foto option[selected]')?.getAttribute('value')).toBe('');
	});

	it.each(['com', 'sem'])('keeps the "%s" photo option after the search', (foto) => {
		const form = { cadastros: [], values: { nome: '', trabalhadores: 'false', foto } };

		const document = parseRenderedBody(render(Page, { props: { form } }).body);

		expect(document.querySelector('#foto option[selected]')?.getAttribute('value')).toBe(foto);
	});

	it('associates a photo filter error with its field through a single element', () => {
		const form = {
			values: { nome: '', trabalhadores: 'false', foto: 'talvez' },
			errors: { foto: ['Filtro de foto inválido.'] },
		};

		const document = parseRenderedBody(render(Page, { props: { form } }).body);
		const select = getRenderedSelect(document, '#foto');

		expect(select.getAttribute('aria-invalid')).toBe('true');
		expect(select.getAttribute('aria-describedby')).toBe('foto-errors');
		expect(document.querySelectorAll('#foto-errors')).toHaveLength(1);
		expect(document.querySelector('#foto-errors')?.textContent).toContain('Filtro de foto inválido.');
	});

	it('groups the formatted WhatsApp numbers in the menu of a single icon', () => {
		const { links, menus } = renderActions({ telefone: '7933333333', celular: '79999999999' });

		expect(menus).toEqual([{ label: 'Mostrar WhatsApp de MARIA', links: 2 }]);
		expect(links.slice(1)).toEqual([
			{
				label: 'Conversar com MARIA por WhatsApp: (79) 3333-3333',
				text: '(79) 3333-3333',
				href: 'https://wa.me/557933333333',
				target: '_blank',
			},
			{
				label: 'Conversar com MARIA por WhatsApp: (79) 99999-9999',
				text: '(79) 99999-9999',
				href: 'https://wa.me/5579999999999',
				target: '_blank',
			},
		]);
	});

	it('shows only the edit action without a valid phone', () => {
		const { links, menus } = renderActions({ telefone: null, celular: '99' });

		expect(links.map(({ label }) => label)).toEqual(['Editar cadastro de MARIA']);
		expect(menus).toEqual([]);
	});

	it('rolls back a failed flag update with a visible error', async () => {
		const checkbox = { checked: true };
		const pending: boolean[] = [];
		const errors: string[] = [];
		const send = vi.fn().mockResolvedValue(new Response(null, { status: 500 }));

		await updateCadastroFlag(checkbox, { id: 4, field: 'trab' }, send, {
			setPending: (_, __, active) => pending.push(active),
			setError: (message) => errors.push(message),
		});

		expect(send).toHaveBeenCalledWith({ id: 4, field: 'trab', value: true });
		expect(checkbox.checked).toBe(false);
		expect(pending).toEqual([true, false]);
		expect(errors.at(-1)).toBe('Não foi possível atualizar o cadastro. Tente novamente.');
	});

	it('keeps a successful flag value after its pending state ends', async () => {
		const checkbox = { checked: false };
		const pending: boolean[] = [];

		await updateCadastroFlag(checkbox, { id: 4, field: 'frequencia' }, () => Promise.resolve(new Response()), {
			setPending: (_, __, active) => pending.push(active),
			setError: vi.fn(),
		});

		expect(checkbox.checked).toBe(false);
		expect(pending).toEqual([true, false]);
	});

	it('rolls a flag back when the request cannot reach the endpoint', async () => {
		const checkbox = { checked: true };
		const errors: string[] = [];

		await updateCadastroFlag(checkbox, { id: 4, field: 'desencarnado' }, () => Promise.reject(new Error()), {
			setPending: vi.fn(),
			setError: (message) => errors.push(message),
		});

		expect(checkbox.checked).toBe(false);
		expect(errors.at(-1)).toBe('Não foi possível atualizar o cadastro. Tente novamente.');
	});
});
