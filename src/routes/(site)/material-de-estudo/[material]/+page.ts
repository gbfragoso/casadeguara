import { error } from '@sveltejs/kit';

import { findStudyMaterial } from '#lib/site/study-materials/index.js';
import { STUDY_MATERIAL_SLUGS, isStudyMaterialSlug } from '#lib/site/study-materials/slugs.js';

import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => STUDY_MATERIAL_SLUGS.map((material) => ({ material }));

export const load: PageLoad = ({ params }) => {
	const slug = params.material;
	if (!isStudyMaterialSlug(slug)) error(404, 'Página não encontrada');

	return { conteudo: findStudyMaterial(slug) };
};
