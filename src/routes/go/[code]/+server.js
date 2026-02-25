import { json, redirect } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export function GET({ params, request }) {
	const { code } = params;
	const userAgent = request.headers.get('user-agent') || '';

	if (userAgent.includes('Mastodon')) {
		return json({ error: 'disallowed by robots.txt' }, { status: 403 });
	}

	if (!code.match(/[a-z0-9]+/)) {
		return new Response('Invalid code', { status: 400 });
	}

	throw redirect(302, `https://globe.adsb.fi/?icao=${code}&zoom=13`);
}
