import { createBibliotecaEtiquetasHandlers } from '#lib/server/biblioteca/etiquetas/page-handlers.js';

import type { PageServerLoad } from './$types';

const handlers = createBibliotecaEtiquetasHandlers();
export const load: PageServerLoad = handlers.load;
