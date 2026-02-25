import { track } from '$lib/bot/bot.mjs';

// Start the flight tracker background task
if (process.env.TRACK_ADSB !== 'false') {
	console.log('Starting background flight tracker...');
	// Run every 30 seconds
	setInterval(track, 30 * 1000);
	// Run once immediately on startup
	track();
}

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
	// Apply CORS for API routes
	if (
		event.url.pathname.startsWith('/tracks') ||
		event.url.pathname.startsWith('/v2/tracks') ||
		event.url.pathname === '/v2/range'
	) {
		// Handle preflight requests
		if (event.request.method === 'OPTIONS') {
			return new Response(null, {
				headers: {
					'Access-Control-Allow-Origin': '*',
					'Access-Control-Allow-Methods': 'GET, OPTIONS',
					'Access-Control-Allow-Headers': 'Content-Type'
				}
			});
		}

		const response = await resolve(event);
		response.headers.set('Access-Control-Allow-Origin', '*');
		return response;
	}

	return resolve(event);
}
