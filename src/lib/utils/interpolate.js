export function interpolateCoordinates(coords, minDistance) {
	if (!coords || coords.length < 2) {
		return coords;
	}

	const interpolated = [];
	interpolated.push(coords[0]);

	for (let i = 0; i < coords.length - 1; i++) {
		const p1 = coords[i];
		const p2 = coords[i + 1];

		const dx = p2[0] - p1[0];
		const dy = p2[1] - p1[1];
		const segmentDistance = Math.sqrt(dx * dx + dy * dy);

		if (segmentDistance > minDistance) {
			const numIntervals = Math.ceil(segmentDistance / minDistance);
			const stepX = dx / numIntervals;
			const stepY = dy / numIntervals;

			for (let j = 1; j < numIntervals; j++) {
				const interpolatedX = p1[0] + j * stepX;
				const interpolatedY = p1[1] + j * stepY;
				interpolated.push([interpolatedX, interpolatedY]);
			}
		}
		interpolated.push(p2);
	}

	return interpolated;
}
