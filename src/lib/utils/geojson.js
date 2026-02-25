import { getDistance } from 'geolib';
import { interpolateCoordinates } from './interpolate';

const interpolateAmount = 0.005;

export function getPoints(tracks, viz) {
	if (viz !== 'heatmap') return { type: 'FeatureCollection', features: [] };

	const features = Object.values(tracks).flatMap((track) =>
		interpolateCoordinates(track.lineString || [], interpolateAmount).map((point) => ({
			type: 'Feature',
			geometry: {
				type: 'Point',
				coordinates: [point[0], point[1]]
			}
		}))
	);

	console.log(`Generated ${features.length} points for heatmap`);

	console.log(`Generated ${features.length} points for heatmap`);

	return {
		type: 'FeatureCollection',
		features
	};
}

export function getScribbles(tracks, aircrafts, viz) {
	if (viz !== 'scribbles') return { type: 'FeatureCollection', features: [] };

	const aircraftByCode = aircrafts.reduce((obj, ac) => {
		obj[ac.name] = ac;
		return obj;
	}, {});

	const tracksWithAircrafts = Object.entries(tracks).map(([name, { lineString }]) => ({
		aircraft: aircraftByCode[name],
		lineString
	}));

	const splitTracksWithAircrafts = tracksWithAircrafts.reduce((arr, track) => {
		if (!track.lineString || track.lineString.length < 2) {
			arr.push({
				aircraft: track.aircraft,
				lineString: track.lineString || []
			});
			return arr;
		}

		let currentSegment = [track.lineString[0]];
		let segments = [currentSegment];

		for (let i = 1; i < track.lineString.length; i++) {
			const prevPoint = track.lineString[i - 1];
			const currentPoint = track.lineString[i];

			const distance = getDistance(
				{ latitude: prevPoint[1], longitude: prevPoint[0] },
				{ latitude: currentPoint[1], longitude: currentPoint[0] }
			);

			if (distance > 5000) {
				currentSegment = [currentPoint];
				segments.push(currentSegment);
			} else {
				currentSegment.push(currentPoint);
			}
		}

		segments.forEach((segment) => {
			arr.push({
				aircraft: track.aircraft,
				lineString: segment
			});
		});

		return arr;
	}, []);

	const features = splitTracksWithAircrafts.map((flight) => ({
		type: 'Feature',
		properties: { category: flight.aircraft?.category },
		geometry: {
			type: 'LineString',
			coordinates: flight.lineString.map((p) => [p[0], p[1]])
		}
	}));

	console.log(`Generated ${features.length} scribbles`);

	return {
		type: 'FeatureCollection',
		features
	};
}
