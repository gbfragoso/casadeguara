import { createRegistrationListHandlers } from '#lib/server/secretaria/cadastros/list-handlers.js';
import { afterEach, describe, expect, it, vi } from 'vitest';

const CADASTRO = {
	idleitor: 4,
	nome: 'MARIA',
	trab: true,
	frequencia: false,
	desencarnado: false,
	amigoFraterno: false,
	telefone: '7933333333',
	celular: '79999999999',
};

const createSearch = (fields: Record<string, string>, roles = 'secretaria') => ({
	locals: { user: { id: 'user-1', roles } },
	request: new Request('http://localhost/secretaria/cadastros', {
		method: 'POST',
		body: new URLSearchParams(fields),
	}),
});

const createHandlers = () => {
	const fetchSecretaria = vi.fn().mockResolvedValue([CADASTRO]);

	return { fetchSecretaria, search: createRegistrationListHandlers({ model: { fetchSecretaria } }).actions.default };
};

afterEach(() => {
	vi.restoreAllMocks();
});

describe('createRegistrationListHandlers', () => {
	it('denies access before reading the search', async () => {
		const { fetchSecretaria, search } = createHandlers();
		const event = createSearch({ nome: '' }, 'biblioteca');

		const thrown = await search(event).catch((reason: unknown) => reason);

		expect(thrown).toMatchObject({ status: 401 });
		expect(event.request.bodyUsed).toBe(false);
		expect(fetchSecretaria).not.toHaveBeenCalled();
	});

	it('rejects an unknown photo filter without querying the registrations', async () => {
		const { fetchSecretaria, search } = createHandlers();

		const result = await search(createSearch({ nome: 'Maria', trabalhadores: 'true', foto: 'talvez' }));

		expect(result).toMatchObject({
			status: 400,
			data: {
				values: { nome: 'Maria', trabalhadores: 'true', foto: 'talvez' },
				errors: { foto: ['Filtro de foto inválido.'] },
			},
		});
		expect(fetchSecretaria).not.toHaveBeenCalled();
	});

	it.each([
		['', undefined],
		['com', true],
		['sem', false],
	])('searches with the "%s" photo filter and returns the registrations', async (foto, hasPhoto) => {
		const { fetchSecretaria, search } = createHandlers();

		const result = await search(createSearch({ nome: 'Maria', trabalhadores: 'true', foto }));

		expect(fetchSecretaria).toHaveBeenCalledWith('Maria', true, hasPhoto);
		expect(result).toEqual({
			cadastros: [CADASTRO],
			values: { nome: 'Maria', trabalhadores: 'true', foto },
		});
	});

	it('reports a failed query as a server error', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const { fetchSecretaria, search } = createHandlers();
		fetchSecretaria.mockRejectedValue(new Error('connection lost'));

		const thrown = await search(createSearch({ nome: '' })).catch((reason: unknown) => reason);

		expect(thrown).toMatchObject({ status: 500 });
	});
});
