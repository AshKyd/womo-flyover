<script>
	import '../app.css';
	import Map from '$lib/components/Map.svelte';
	import Hud from '$lib/components/Hud.svelte';
	import { flightState } from '$lib/state.svelte';
	import { page } from '$app/state';

	let { children } = $props();

	// Reactively update state when URL params change
	$effect(() => {
		const dateParam = page.params.date;
		if (dateParam && dateParam !== flightState.date) {
			flightState.refreshData(dateParam);
		} else if (!dateParam && flightState.status === 'firstload') {
			// Load today's data if no date in URL
			flightState.refreshData();
		}
	});
</script>

<Hud title="Brisbane air traffic heatmap" />
<Map />

{@render children()}
