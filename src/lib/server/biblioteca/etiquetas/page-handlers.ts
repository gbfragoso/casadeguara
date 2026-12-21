import type { RequestEvent } from '@sveltejs/kit';

import { requireLibraryAccess } from '#lib/server/authorization/biblioteca.js';

const load = async ({ locals }: RequestEvent) => {
	requireLibraryAccess(locals.user);
};

export const createBibliotecaEtiquetasHandlers = () => ({ load });
