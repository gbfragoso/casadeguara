import { db } from '#lib/server/database/connection.js';
import { cadastroFotos } from '#lib/server/database/schema.js';
import { describe, expect, it } from 'vitest';

import { createTestName, model, withBibliotecaCadastros } from './test-support';

const withPhotoCadastros = (callback: (prefix: string) => Promise<void>) => {
	const prefix = createTestName('foto');
	const inputs = [
		{ nome: `${prefix}A`, trab: true },
		{ nome: `${prefix}B`, trab: false },
		{ nome: `${prefix}C`, trab: true },
		{ nome: `${prefix}D`, trab: false },
	];

	return withBibliotecaCadastros(inputs, async ([workerWithPhoto, visitorWithPhoto]) => {
		await db.insert(cadastroFotos).values(
			[workerWithPhoto, visitorWithPhoto].map(({ idleitor }) => ({
				cadastroId: idleitor,
				original: Uint8Array.of(1),
				cartao: Uint8Array.of(2),
			})),
		);
		await callback(prefix);
	});
};

describe('CadastroModel secretaria photo filter', () => {
	it.each([
		['every registration without a filter', false, undefined, ['A', 'B', 'C', 'D']],
		['registrations with a photo', false, true, ['A', 'B']],
		['registrations without a photo', false, false, ['C', 'D']],
		['workers with a photo', true, true, ['A']],
		['workers without a photo', true, false, ['C']],
	])('returns %s', async (_result, workersOnly, hasPhoto, expected) => {
		await withPhotoCadastros(async (prefix) => {
			const registrations = await model.fetchSecretaria(prefix, workersOnly, hasPhoto);

			expect(registrations.map(({ nome }) => nome)).toEqual(expected.map((suffix) => `${prefix}${suffix}`));
		});
	});
});
