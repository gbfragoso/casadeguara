import { describe, expect, it } from 'vitest';

import { listWhatsappContacts } from '#lib/cadastros/whatsapp.js';

describe('listWhatsappContacts', () => {
	it('links with the country code and labels landline and mobile numbers without it', () => {
		const contacts = listWhatsappContacts({ telefone: '7933333333', celular: '79999999999' });

		expect(contacts).toEqual([
			{ phone: '7933333333', label: '(79) 3333-3333', href: 'https://wa.me/557933333333' },
			{ phone: '79999999999', label: '(79) 99999-9999', href: 'https://wa.me/5579999999999' },
		]);
	});

	it('merges equal numbers into one contact', () => {
		const contacts = listWhatsappContacts({ telefone: '79999999999', celular: '79999999999' });

		expect(contacts).toHaveLength(1);
	});

	it.each([null, '', '99', '999999999', '557999999999', '79 99999999', '07933333333'])('ignores %j', (telefone) => {
		const contacts = listWhatsappContacts({ telefone, celular: null });

		expect(contacts).toEqual([]);
	});
});
