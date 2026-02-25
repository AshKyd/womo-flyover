<script>
	import { flightState } from '$lib/state.svelte';
	import { goto } from '$app/navigation';

	let { title } = $props();

	const pastFortnight = Array.from({ length: 14 }, (_, i) => {
		const d = new Date();
		const aest = new Date(d.getTime() + 10 * 60 * 60 * 1000);
		aest.setDate(aest.getDate() - i);
		return aest.toISOString().split('T')[0];
	});

	async function onDateChange(e) {
		const newDate = e.target.value;
		await goto(`/${newDate}`);
	}

	function onVizChange(e) {
		flightState.viz = e.target.value;
	}
</script>

<div class="womo-hud">
	<h1>{title}</h1>
	<div class="womo-hud__controls">
		<select value={flightState.date} onchange={onDateChange}>
			{#each pastFortnight as dateString}
				<option value={dateString}>
					{dateString}
					{dateString === pastFortnight[0] ? " - today's live data" : ""}
				</option>
			{/each}
		</select>
		<select value={flightState.viz} onchange={onVizChange}>
			<option value="heatmap">View as Heatmap</option>
			<option value="scribbles">View as Scribbles</option>
		</select>
	</div>
</div>

<style>
	.womo-hud {
		position: absolute;
		top: 10px;
		left: 10px;
		z-index: 10;
		background: white;
		box-shadow: 0 0 0 2px #0000001a;
		color: black;
		padding: 10px 20px;
		border-radius: 4px;
		font-size: 1rem;
	}

	.womo-hud h1 {
		font-size: inherit;
		font-weight: bold;
		margin-bottom: 5px;
	}

	.womo-hud__controls {
		display: flex;
		gap: 5px;
	}

	.womo-hud__controls select {
		padding: 5px 10px;
	}

	@media (max-width: 728px) {
		.womo-hud__controls {
			flex-direction: column;
		}
	}
</style>
