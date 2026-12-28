import { z } from 'zod';

import { createCheckboxSchema, createOptionalBirthdaySchema, createSearchNameSchema } from './common';
import { createPersonalRegistrationFields } from './personal';
import { normalizeSensitiveUpdate, sensitiveUpdateFields, validateSensitiveUpdate } from './sensitive';

const secretariaFields = {
	...createPersonalRegistrationFields('trabalhador'),
	aniversario: createOptionalBirthdaySchema().optional(),
};

export const secretariaSearchSchema = z.strictObject(
	{
		nome: createSearchNameSchema('trabalhador'),
		trabalhadores: createCheckboxSchema('Filtro de trabalhadores inválido.').optional().default(false),
		foto: z
			.enum(['', 'com', 'sem'], { error: 'Filtro de foto inválido.' })
			.optional()
			.transform((value) => (value ? value === 'com' : undefined)),
	},
	'Dados do cadastro inválidos.',
);
export const secretariaCreateSchema = z.strictObject(secretariaFields, 'Dados do cadastro inválidos.');
export const secretariaUpdateSchema = z
	.strictObject({ ...secretariaFields, ...sensitiveUpdateFields }, 'Dados do cadastro inválidos.')
	.superRefine(validateSensitiveUpdate)
	.transform(normalizeSensitiveUpdate);

export type SecretariaSearchInput = z.output<typeof secretariaSearchSchema>;
export type SecretariaCreateInput = z.output<typeof secretariaCreateSchema>;
export type SecretariaUpdateInput = z.output<typeof secretariaUpdateSchema>;
