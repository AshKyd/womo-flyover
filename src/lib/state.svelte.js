import { getPoints, getScribbles } from './utils/geojson';
import polyline from '@mapbox/polyline';

export function createFlightState() {
	let date = $state(new Date().toISOString().split('T')[0]);

	// Hash management: #viz/zoom/lat/lon
	let viz = $state('heatmap');
	let zoom = $state(8);
	let lat = $state(-27.5);
	let lon = $state(153.0);

	function updateHash() {
		if (typeof window === 'undefined') return;
		const hash = `viz=${viz}&map=${zoom.toFixed(2)}/${lat.toFixed(4)}/${lon.toFixed(4)}`;
		if (decodeURIComponent(window.location.hash) !== '#' + hash) {
			history.replaceState(null, '', '#' + hash);
		}
	}

	function parseHash() {
		if (typeof window === 'undefined' || !window.location.hash) return;
		const params = new URLSearchParams(window.location.hash.slice(1));

		const v = params.get('viz');
		if (v && ['heatmap', 'scribbles'].includes(v)) viz = v;

		const mapParam = params.get('map');
		if (mapParam) {
			const [z, la, lo] = mapParam.split('/').map(Number);
			if (!isNaN(z)) zoom = z;
			if (!isNaN(la)) lat = la;
			if (!isNaN(lo)) lon = lo;
		}
	}

	if (typeof window !== 'undefined') {
		parseHash();
		window.addEventListener('hashchange', parseHash);
	}

	let tracks = $state({});
	let aircrafts = $state([]);
	let status = $state('firstload');

	const geojsonPoints = $derived.by(() => getPoints(tracks, viz));
	const geojsonScribble = $derived.by(() => getScribbles(tracks, aircrafts, viz));

	async function refreshData(newDate) {
		if (newDate) date = newDate;
		status = status === 'firstload' ? 'firstload' : 'refreshing';

		try {
			const res = await fetch(`/v2/tracks/${date}`);
			if (!res.ok) throw new Error('Failed to fetch tracks');
			const data = await res.json();
			console.log(`Fetched data for ${date}:`, {
				tracksCount: Object.keys(data.polylineTracks).length,
				aircraftsCount: data.aircrafts.length
			});

			// Decode polyline data
			Object.values(data.polylineTracks).forEach((track) => {
				track.lineString = polyline.decode(track.lineString);
			});

			tracks = data.polylineTracks;
			aircrafts = data.aircrafts;
			status = 'ready';
		} catch (err) {
			console.error('Error refreshing data:', err);
			status = 'error';
		}
	}

	return {
		get date() {
			return date;
		},
		set date(v) {
			date = v;
		},
		get viz() {
			return viz;
		},
		set viz(v) {
			viz = v;
			updateHash();
		},
		get zoom() {
			return zoom;
		},
		set zoom(v) {
			zoom = v;
			updateHash();
		},
		get lat() {
			return lat;
		},
		set lat(v) {
			lat = v;
			updateHash();
		},
		get lon() {
			return lon;
		},
		set lon(v) {
			lon = v;
			updateHash();
		},
		syncMap(z, la, lo) {
			zoom = z;
			lat = la;
			lon = lo;
			updateHash();
		},
		get tracks() {
			return tracks;
		},
		get aircrafts() {
			return aircrafts;
		},
		get status() {
			return status;
		},
		set status(v) {
			status = v;
		},
		get geojsonPoints() {
			return geojsonPoints;
		},
		get geojsonScribble() {
			return geojsonScribble;
		},
		refreshData
	};
}

export const flightState = createFlightState();
