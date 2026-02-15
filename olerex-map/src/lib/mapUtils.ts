import { Location, STATUS_COLORS, LocationStatus } from './types';

export function buildMarkerGeoJSON(locations: Location[]): GeoJSON.FeatureCollection {
    return {
        type: 'FeatureCollection',
        features: locations.map((loc) => ({
            type: 'Feature' as const,
            geometry: {
                type: 'Point' as const,
                coordinates: [loc.screenLon, loc.screenLat],
            },
            properties: {
                locationId: loc.locationId,
                address: loc.address,
                status: loc.status,
                color: STATUS_COLORS[loc.status as LocationStatus] || STATUS_COLORS['Ülevaatamisel'],
                complexity: loc.complexity,
                hasElec: loc.elecLat !== null && loc.elecLon !== null,
            },
        })),
    };
}

export function buildCableLinesGeoJSON(locations: Location[]): GeoJSON.FeatureCollection {
    return {
        type: 'FeatureCollection',
        features: locations
            .filter((loc) => loc.elecLat !== null && loc.elecLon !== null)
            .map((loc) => ({
                type: 'Feature' as const,
                geometry: {
                    type: 'LineString' as const,
                    coordinates: [
                        [loc.screenLon, loc.screenLat],
                        [loc.elecLon!, loc.elecLat!],
                    ],
                },
                properties: {
                    locationId: loc.locationId,
                    status: loc.status,
                    color: STATUS_COLORS[loc.status as LocationStatus] || STATUS_COLORS['Ülevaatamisel'],
                },
            })),
    };
}

export function getMapBounds(locations: Location[]): [[number, number], [number, number]] | null {
    if (locations.length === 0) return null;

    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;

    for (const loc of locations) {
        minLon = Math.min(minLon, loc.screenLon);
        maxLon = Math.max(maxLon, loc.screenLon);
        minLat = Math.min(minLat, loc.screenLat);
        maxLat = Math.max(maxLat, loc.screenLat);
    }

    // Add padding
    const lonPad = (maxLon - minLon) * 0.1 || 0.01;
    const latPad = (maxLat - minLat) * 0.1 || 0.01;

    return [
        [minLon - lonPad, minLat - latPad],
        [maxLon + lonPad, maxLat + latPad],
    ];
}
