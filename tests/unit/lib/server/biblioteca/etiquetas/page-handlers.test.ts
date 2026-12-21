import { describe, expect, it } from 'vitest';

import { LOGIN_PATH } from '#lib/navigation/system-modules.js';
import { createBibliotecaEtiquetasHandlers } from '#lib/server/biblioteca/etiquetas/page-handlers.js';
import { expectHttpError, expectRedirect, runHandler } from '../../../../support/handler-event';

const { load } = createBibliotecaEtiquetasHandlers();

describe('TU-08 createBibliotecaEtiquetasHandlers', () => {
	it('redirects an anonymous visitor', async () => {
		const { redirect } = await expectRedirect(load);

		expect(redirect).toMatchObject({ status: 302, location: LOGIN_PATH });
	});

	it('rejects a user from another module', async () => {
		const { error } = await expectHttpError(load, { roles: 'secretaria' });

		expect(error.status).toBe(401);
	});

	it('lets a library user open the page', async () => {
		const { result } = await runHandler(load, { roles: 'biblioteca' });

		expect(result).toBeUndefined();
	});
});
