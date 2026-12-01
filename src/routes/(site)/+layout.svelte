<script lang="ts">
	import '@fontsource-variable/bricolage-grotesque';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { INSTITUTION_SITE_ORIGIN } from '#lib/brand/institution.js';
	import SiteFooter from '#lib/components/site/SiteFooter.svelte';
	import SiteHeader from '#lib/components/site/SiteHeader.svelte';

	type Props = { children: Snippet };

	let { children }: Props = $props();
</script>

<svelte:head>
	<link rel="canonical" href={`${INSTITUTION_SITE_ORIGIN}${page.url.pathname}`} />
</svelte:head>

<div data-site class="relative bg-ground text-ink">
	<SiteHeader currentPath={page.url.pathname} />
	<main>
		{@render children()}
	</main>
	<SiteFooter />
</div>

<style>
	@media (prefers-reduced-motion: no-preference) {
		:global(html:has([data-site])) {
			scroll-behavior: smooth;
		}
	}
</style>
