<script>
	import { onMount, onDestroy } from 'svelte';
	import maplibregl from 'maplibre-gl';
	const { GeolocateControl } = maplibregl;
	import 'maplibre-gl/dist/maplibre-gl.css';
	import { flightState } from '$lib/state.svelte';

	import mapStyleJson from '$lib/assets/map/mapstyle.json';
	import heatmapJson from '$lib/assets/map/heatmap.json';

	let mapContainer = $state();
	let map = $state();
	let pointsSource = $state();
	let scribbleSource = $state();

	const emptyGeoJson = {
		type: 'FeatureCollection',
		features: []
	};

	onMount(() => {
		// Blank source attributions to avoid duplicates from OpenFreeMap
		const style = { ...mapStyleJson };
		style.sources = { ...style.sources };
		Object.keys(style.sources).forEach((key) => {
			style.sources[key] = { ...style.sources[key], attribution: '' };
		});

		const fitBounds = [
			[152.789, -27.6268],
			[153.219, -27.307]
		];

		const maxBounds = [
			[152.0, -28.5], // Expanded Southwest
			[154.0, -26.5] // Expanded Northeast
		];

		map = new maplibregl.Map({
			container: mapContainer,
			style,
			center: [flightState.lon, flightState.lat],
			zoom: flightState.zoom,
			maxBounds: maxBounds,
			attributionControl: false
		});

		map.on('moveend', () => {
			const center = map.getCenter();
			flightState.syncMap(map.getZoom(), center.lat, center.lng);
		});

		if (!window.location.hash.includes('map=')) {
			map.fitBounds(fitBounds);
		}

		map.on('load', () => {
			map.addControl(new maplibregl.NavigationControl());
			map.addControl(
				new maplibregl.AttributionControl({
					compact: true,
					customAttribution: [
						'© <a target="_blank" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
						'<a target="_blank" href="https://openfreemap.org">OpenFreeMap</a>',
						'<a target="_blank" href="https://adsb.fi/">Data: adsb.fi</a>',
						'<a href="https://github.com/AshKyd/womo-flight-tracker">Source code</a>',
						'Powered by <a target="_blank" href="https://maplibre.org/">MapLibre</a>'
					].join(' ♥ ')
				})
			);
			map.addControl(
				new GeolocateControl({
					positionOptions: { enableHighAccuracy: false },
					trackUserLocation: false
				})
			);

			// Find a better insertion point: above roads but below city/town labels.
			// We look for the first 'place' label or fall back to the first symbol with text.
			const layers = map.getStyle().layers;
			const firstLabelLayerId =
				layers.find((l) => l.id.includes('place'))?.id ||
				layers.find((l) => l.type === 'symbol' && l.layout?.['text-field'])?.id;

			// Make location labels stand out: white text with opaque black border
			layers.forEach((layer) => {
				if (layer.type === 'symbol' && layer.id.includes('place')) {
					map.setPaintProperty(layer.id, 'text-color', '#ffffff');
					map.setPaintProperty(layer.id, 'text-halo-color', '#000000');
					map.setPaintProperty(layer.id, 'text-halo-width', 1.5);
					map.setPaintProperty(layer.id, 'text-halo-blur', 0);
				}
			});

			// Add Heatmap Source & Layer
			map.addSource('geojson-flights-points', {
				type: 'geojson',
				data: emptyGeoJson
			});
			map.addLayer(heatmapJson, firstLabelLayerId);
			pointsSource = map.getSource('geojson-flights-points');
			console.log('Heatmap source and layer added', !!pointsSource);

			// Add Scribble Source & Layer
			map.addSource('geojson-scribble', {
				type: 'geojson',
				data: emptyGeoJson
			});
			map.addLayer(
				{
					id: 'geojson-scribble-layer',
					type: 'line',
					source: 'geojson-scribble',
					paint: {
						'line-color': ['case', ['==', ['get', 'category'], 'A7'], 'black', 'red'],
						'line-width': 1,
						'line-opacity': [
							'case',
							['==', ['get', 'category'], 'A7'],
							0.5,
							['==', ['get', 'category'], 'A1'],
							0.1,
							['==', ['get', 'category'], ''],
							0.1,
							0.25
						]
					}
				},
				firstLabelLayerId
			);
			scribbleSource = map.getSource('geojson-scribble');
			console.log('Scribble source and layer added', !!scribbleSource);
		});
	});

	onDestroy(() => {
		if (map) map.remove();
	});

	$effect(() => {
		if (map) {
			const center = map.getCenter();
			const currentZoom = map.getZoom();
			if (
				currentZoom !== flightState.zoom ||
				center.lat !== flightState.lat ||
				center.lng !== flightState.lon
			) {
				map.jumpTo({
					center: [flightState.lon, flightState.lat],
					zoom: flightState.zoom
				});
			}
		}
	});

	$effect(() => {
		if (pointsSource) {
			const data = flightState.geojsonPoints;
			console.log('Setting points data', data.features.length);
			pointsSource.setData(data);
		}
	});

	$effect(() => {
		if (scribbleSource) {
			const data = flightState.geojsonScribble;
			console.log('Setting scribble data', data.features.length);
			scribbleSource.setData(data);
		}
	});
</script>

<div class="map map--{flightState.status}" bind:this={mapContainer}></div>

{#if flightState.status === 'firstload' || flightState.status === 'refreshing'}
	<div class="loader">
		<div class="loader__contents">
			<div class="loader__spinner"></div>
			<div class="loader__text">Loading...</div>
		</div>
	</div>
{/if}

<style>
	.map,
	.loader {
		position: absolute;
		left: 0;
		top: 0;
		width: 100vw;
		height: 100vh;
		transition: opacity 0.25s;
	}

	.map--firstload {
		opacity: 0;
	}

	.loader {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-direction: column;
		z-index: 5;
		pointer-events: none;
		animation: fadein 0.25s;
	}
	.loader__contents {
		width: fit-content;
		border-radius: 4px;
		background: white;
		box-shadow: 0 0 0 2px #0000001a;
		padding: 20px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}
	.loader__spinner {
		width: 32px;
		height: 32px;
		border-radius: 1000px;
		border: 3px solid gray;
		border-color: transparent transparent transparent #00000088;
		animation: spin linear 1s infinite;
		margin-bottom: 10px;
	}
	@keyframes spin {
		from {
			transform: rotate(0);
		}
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes fadein {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
</style>
