import { json } from '@sveltejs/kit';
import { getAvailableDateRange } from '$lib/bot/db.mjs';

/** @type {import('./$types').RequestHandler} */
export async function GET() {
	try {
		const range = await getAvailableDateRange();
		return json({ tracks: range });
	} catch (err) {
		return json({ error: 'Database error' }, { status: 500 });
	}
}
