import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { INSTITUTION_SITE_ORIGIN } from '#lib/brand/institution.js';
import { SITE_MENU } from '#lib/site/menu.js';

const LOCATION = /<loc>(.*?)<\/loc>/g;

const readStaticFile = (name: string) => readFileSync(`static/${name}`, 'utf8');

describe('search engine indexing files', () => {
	it('lists the homepage, every menu page and the public catalog in the sitemap', () => {
		const menuPaths = SITE_MENU.flatMap((item) => (item.kind === 'group' ? item.links : [item])).map(
			({ path }) => path,
		);

		const locations = [...readStaticFile('sitemap.xml').matchAll(LOCATION)].map(([, location]) => location);

		expect(locations).toEqual(['', ...menuPaths, 'acervo'].map((path) => `${INSTITUTION_SITE_ORIGIN}/${path}`));
	});

	it('announces the sitemap without blocking the pages that declare noindex', () => {
		const rules = readStaticFile('robots.txt').trim().split(/\r?\n/);

		expect(rules).toContain(`Sitemap: ${INSTITUTION_SITE_ORIGIN}/sitemap.xml`);
		expect(rules.filter((rule) => /^disallow:\s*\S/i.test(rule))).toEqual([]);
	});
});
