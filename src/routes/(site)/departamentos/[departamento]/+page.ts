import { error } from '@sveltejs/kit';

import { findDepartmentPage } from '#lib/site/department-pages/index.js';
import { DEPARTMENT_PAGE_SLUGS, isDepartmentPageSlug } from '#lib/site/department-pages/slugs.js';
import { findDepartmentCard } from '#lib/site/departments.js';

import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => DEPARTMENT_PAGE_SLUGS.map((departamento) => ({ departamento }));

export const load: PageLoad = ({ params }) => {
	const slug = params.departamento;
	if (!isDepartmentPageSlug(slug)) error(404, 'Página não encontrada');

	return { slug, conteudo: findDepartmentPage(slug), resumo: findDepartmentCard(slug)?.resumo ?? null };
};
