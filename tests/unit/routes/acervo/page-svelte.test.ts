import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import Page from '../../../../src/routes/acervo/+page.svelte';
import { parseRenderedBody } from '../../support/rendered-document';

const colecoes = Promise.resolve([{ idserie: 3, nome: 'Coleção Caminhos', dataCadastro: null }]);
const livro = { idlivro: 9, titulo: 'Caminhos da Luz', autores: ['Clara Ventura', 'Paulo Sereno'], disponiveis: 2 };

const renderOnServer = (form: { livros: (typeof livro)[] } | null) =>
	parseRenderedBody(render(Page, { props: { data: { colecoes }, form } }).body);

describe('public acervo page', () => {
	it('declares the official domain as the canonical address of the catalog', () => {
		const { head } = render(Page, { props: { data: { colecoes }, form: null } });

		const canonical = parseRenderedBody(head).querySelector('link[rel="canonical"]');

		expect(canonical?.getAttribute('href')).toBe('https://www.casadeguara.org.br/acervo');
	});

	it('labels every search filter of the public catalog', () => {
		const document = renderOnServer(null);

		const labels = [...document.querySelectorAll('label')].map((label) => [
			label.getAttribute('for'),
			label.textContent,
		]);

		expect(labels).toEqual([
			['titulo', 'Título'],
			['autor', 'Autor'],
			['editora', 'Editora'],
			['serie', 'Coleção'],
			['keyword', 'Palavra-chave'],
		]);
	});

	it('offers only the all-collections choice while the collections load', () => {
		const document = renderOnServer(null);

		const options = [...document.querySelectorAll('#serie option')].map((option) => [
			option.getAttribute('value'),
			option.textContent,
		]);

		expect(options).toEqual([['', 'Todas as coleções']]);
	});

	it('shows only the search form before a search', () => {
		const document = renderOnServer(null);

		expect(document.querySelector('table')).toBeNull();
		expect(document.querySelector('button[type="submit"]')?.getAttribute('aria-busy')).toBe('false');
	});

	it('lists each found book with its authors and available copies', () => {
		const document = renderOnServer({ livros: [livro] });

		const cells = document.querySelectorAll('tbody tr td');

		expect(cells[0]?.querySelector('p')?.textContent).toBe('Caminhos da Luz');
		expect([...(cells[0]?.querySelectorAll('span') ?? [])].map((tag) => tag.textContent?.trim())).toEqual([
			'Clara Ventura',
			'Paulo Sereno',
		]);
		expect(cells[1]?.textContent).toBe('2');
	});

	it('tells the visitor when no book matches the search', () => {
		const document = renderOnServer({ livros: [] });

		expect(document.querySelector('table')).toBeNull();
		expect(document.querySelector('[role="status"]')?.textContent).toBe(
			'Nenhum livro encontrado. Tente buscar por outro termo.',
		);
	});

	it('limits each text filter to the size stored in the catalog', () => {
		const document = renderOnServer(null);

		const limits = ['titulo', 'autor', 'editora', 'keyword'].map((id) =>
			document.querySelector(`#${id}`)?.getAttribute('maxlength'),
		);

		expect(limits).toEqual(['80', '60', '60', '30']);
	});
});
