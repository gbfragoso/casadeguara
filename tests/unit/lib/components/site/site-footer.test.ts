// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';

import SiteFooter from '#lib/components/site/SiteFooter.svelte';
import { renderComponent } from '../support/render-component.js';

const readLinks = (container: ParentNode, selector: string) =>
	[...container.querySelectorAll(selector)].map((link) => [
		link.getAttribute('aria-label') ?? link.textContent?.trim(),
		link.getAttribute('href'),
	]);

describe('SiteFooter', () => {
	it('links Instagram and YouTube by accessible name', async () => {
		const target = await renderComponent(SiteFooter, {});

		const social = readLinks(target, 'ul[aria-label="Redes sociais"] a');

		expect(social).toEqual([
			['Instagram', 'https://www.instagram.com/casadeguara/'],
			['YouTube', 'https://www.youtube.com/channel/UCFz1gRHG5bq750Nma0Ttc4w'],
		]);
	});

	it('names each social network beside its icon', async () => {
		const target = await renderComponent(SiteFooter, {});

		const texts = [...target.querySelectorAll('ul[aria-label="Redes sociais"] a')].map((link) =>
			link.textContent?.trim(),
		);

		expect(texts).toEqual(['Instagram', 'YouTube']);
	});

	it('invites the visitor to follow the social networks', async () => {
		const target = await renderComponent(SiteFooter, {});

		const headings = [...target.querySelectorAll('h2')].map((heading) => heading.textContent?.trim());

		expect(headings).toContain('Siga a Casa');
	});

	it('draws each social network with its own brand mark', async () => {
		const target = await renderComponent(SiteFooter, {});

		const marks = [...target.querySelectorAll('ul[aria-label="Redes sociais"] a svg')].map((icon) =>
			icon.getAttribute('data-icon'),
		);

		expect(marks).toEqual(['instagram', 'youtube']);
	});

	it('repeats the first level of the site menu in its order and ends with the login', async () => {
		const target = await renderComponent(SiteFooter, {});

		const links = readLinks(target, 'nav a');

		expect(links).toEqual([
			['A instituição', '/a-instituicao'],
			['Diretoria', '/diretoria'],
			['Departamentos', '/departamentos'],
			['Palestras', '/palestras'],
			['Material de Estudo', '/material-de-estudo'],
			['Login', '/login'],
		]);
	});
});
