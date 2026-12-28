export const WHATSAPP_ORIGIN = 'https://wa.me';
const BRAZIL_COUNTRY_CODE = '55';
const NATIONAL_PHONE = /^[1-9]\d{9,10}$/;

type RegistrationPhones = { telefone: string | null; celular: string | null };

export const buildWhatsappUrl = (phone: string) => `${WHATSAPP_ORIGIN}/${BRAZIL_COUNTRY_CODE}${phone}`;

const formatNationalPhone = (phone: string) => phone.replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');

export const listWhatsappContacts = ({ telefone, celular }: RegistrationPhones) =>
	[...new Set([telefone, celular])]
		.filter((phone) => phone !== null)
		.filter((phone) => NATIONAL_PHONE.test(phone))
		.map((phone) => ({ phone, label: formatNationalPhone(phone), href: buildWhatsappUrl(phone) }));
