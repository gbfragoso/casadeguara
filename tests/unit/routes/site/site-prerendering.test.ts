import { describe, expect, it } from 'vitest';

import * as institutionRoute from '../../../../src/routes/(site)/a-instituicao/+page';
import * as departmentRoute from '../../../../src/routes/(site)/departamentos/[departamento]/+page';
import * as boardRoute from '../../../../src/routes/(site)/diretoria/+page';
import * as studyMaterialRoute from '../../../../src/routes/(site)/material-de-estudo/[material]/+page';

describe('public page prerendering', () => {
	it.each([
		['a-instituicao', institutionRoute],
		['diretoria', boardRoute],
		['departamentos', departmentRoute],
		['material-de-estudo', studyMaterialRoute],
	])('publishes %s without running a function on each visit', (_path, route) => {
		expect(route.prerender).toBe(true);
	});

	it('publishes a page for each department', async () => {
		const entries = await departmentRoute.entries();

		expect(entries).toEqual([
			{ departamento: 'biblioteca' },
			{ departamento: 'evangelizacao' },
			{ departamento: 'juventude' },
			{ departamento: 'manjedoura' },
			{ departamento: 'recanto' },
		]);
	});

	it('publishes a page for each study material', async () => {
		const entries = await studyMaterialRoute.entries();

		expect(entries).toEqual([
			{ material: 'atendimento-fraterno' },
			{ material: 'codificacao' },
			{ material: 'curso-de-passes' },
			{ material: 'evangelho-no-lar' },
		]);
	});
});
