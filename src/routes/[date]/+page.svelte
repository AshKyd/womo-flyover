<script>
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>Greater Brisbane Historical Flight Tracker - {page.params.date}</title>
	<meta
		name="description"
		content="Explore historical flight footprints and track aviation noise impacts for {page.params
			.date} across Brisbane, Redcliffe, Ipswich, and Logan."
	/>
	<meta
		property="og:title"
		content="Greater Brisbane Historical Flight Tracker - {page.params.date}"
	/>
	<meta
		property="og:description"
		content="View historical flight paths and heatmap data for {page.params
			.date}. Track flight noise and historical aviation footprints across Greater Brisbane, Redcliffe, Ipswich, and Logan."
	/>
	<meta property="og:type" content="website" />
	<link rel="canonical" href="https://womo-flight-tracker.kyd.au/{page.params.date}" />
</svelte:head>

<!-- Content is rendered in the layout's persistent Map component -->
