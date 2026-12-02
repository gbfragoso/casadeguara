<script lang="ts">
	import { resolve } from '$app/paths';
	import type { SiteMenuGroup } from '#lib/site/menu.js';

	import SiteIcon from './SiteIcon.svelte';
	import SitePageIntro from './SitePageIntro.svelte';

	type Props = { group: SiteMenuGroup; lead: string };

	let { group, lead }: Props = $props();
</script>

<SitePageIntro title={group.rotulo} {lead} />

<div class="mx-auto max-w-7xl px-4 pt-12 pb-24 tablet:px-8 tablet:pt-16 tablet:pb-32">
	<ul class="grid max-w-3xl gap-1 rounded-3xl bg-tint-sky p-2 tablet:p-3">
		{#each group.links as link (link.path)}
			<li>
				<a
					href={resolve(link.path)}
					class="group flex min-h-16 items-center justify-between gap-4 rounded-2xl px-4 py-3 text-ink-strong hover:bg-card hover:no-underline tablet:px-5">
					<span class="font-display text-2xl font-bold underline-offset-4 group-hover:underline">
						{link.rotulo}
					</span>
					<SiteIcon name="chevronDown" class="-rotate-90 text-xl text-primary-ink" />
				</a>
			</li>
		{/each}
	</ul>
</div>
