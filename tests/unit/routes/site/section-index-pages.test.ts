import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import { parseRenderedBody } from '../../support/rendered-document';
import DepartmentsPage from '../../../../src/routes/(site)/departamentos/+page.svelte';
import StudyMaterialsPage from '../../../../src/routes/(site)/material-de-estudo/+page.svelte';

const readLinks = (body: string) =>
	[...parseRenderedBody(body).querySelectorAll('ul a')].map((link) => [
		link.textContent?.trim(),
		link.getAttribute('href'),
	]);

describe('section index pages', () => {
	it('lists every department page', () => {
		const { body } = render(DepartmentsPage);

		expect(readLinks(body)).toEqual([
			['Biblioteca', '/departamentos/biblioteca'],
			['Evangelização', '/departamentos/evangelizacao'],
			['Juventude', '/departamentos/juventude'],
			['Manjedoura', '/departamentos/manjedoura'],
			['Recanto de Potira', '/departamentos/recanto'],
		]);
	});

	it('lists every study material page', () => {
		const { body } = render(StudyMaterialsPage);

		expect(readLinks(body)).toEqual([
			['Atendimento Fraterno', '/material-de-estudo/atendimento-fraterno'],
			['Codificação', '/material-de-estudo/codificacao'],
			['Curso de Passes', '/material-de-estudo/curso-de-passes'],
			['Evangelho no Lar', '/material-de-estudo/evangelho-no-lar'],
		]);
	});

	it('titles the browser tab with the section and the Casa', () => {
		const { head } = render(DepartmentsPage);

		expect(head).toContain('<title>Departamentos · Grupo Espírita Casa de Guará</title>');
	});
});
