import { json } from '@sveltejs/kit';
import { getRowsByDateRange, getAircraftsByDateRange } from '$lib/bot/db.mjs';
import polyline from '@mapbox/polyline';

/** @type {import('./$types').RequestHandler} */
export async function GET({ params }) {
	const { date } = params;

	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
		return json({ error: 'Invalid date format. Use yyyy-mm-dd.' }, { status: 400 });
	}

	const start = `${date}T00:00:00`;
	const end = `${date}T23:59:59`;

	const [tracks, aircrafts] = await Promise.all([
		getRowsByDateRange(start, end),
		getAircraftsByDateRange(start, end)
	]);

	Object.values(tracks).forEach((track) => {
		if (track.lineString) {
			track.lineString = polyline.encode(track.lineString);
		}
	});

	return json({ polylineTracks: tracks, aircrafts });
}
