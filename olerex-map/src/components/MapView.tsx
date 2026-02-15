'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Polyline,
    Tooltip,
    useMap,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Location, STATUS_COLORS, LocationStatus } from '@/lib/types';
import { getMapBounds } from '@/lib/mapUtils';

// Fix Leaflet default icon issue under bundlers
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: '',
    iconUrl: '',
    shadowUrl: '',
});

/* ──────────── tile layers ──────────── */
const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY || 'get_your_key_at_maptiler.com';

const TILE_LAYERS: Record<string, { url: string; attribution: string; label: string }> = {
    maptiler_light: {
        label: 'Light (MapTiler)',
        url: `https://api.maptiler.com/maps/dataviz-light/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`,
        attribution:
            '&copy; <a href="https://www.maptiler.com/copyright">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
    maptiler_streets: {
        label: 'Streets (MapTiler)',
        url: `https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`,
        attribution:
            '&copy; <a href="https://www.maptiler.com/copyright">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
};

/* ──────────── helpers ──────────── */
interface MapViewProps {
    locations: Location[];
    selectedLocationId: string | null;
    onSelectLocation: (locationId: string) => void;
}

/* sub-component: fly to selected marker */
function FlyToSelected({ locations, selectedLocationId }: { locations: Location[]; selectedLocationId: string | null }) {
    const map = useMap();
    const prev = useRef<string | null>(null);

    useEffect(() => {
        if (!selectedLocationId || selectedLocationId === prev.current) return;
        prev.current = selectedLocationId;
        const loc = locations.find((l) => l.locationId === selectedLocationId);
        if (loc) {
            map.flyTo([loc.screenLat, loc.screenLon], 16, { duration: 1 });
        }
    }, [selectedLocationId, locations, map]);

    return null;
}

/* sub-component: fit bounds on initial render */
function FitBounds({ locations }: { locations: Location[] }) {
    const map = useMap();
    const fitted = useRef(false);

    useEffect(() => {
        if (fitted.current || locations.length === 0) return;
        fitted.current = true;
        const bounds = getMapBounds(locations);
        if (bounds) {
            map.fitBounds(
                [
                    [bounds[0][1], bounds[0][0]], // [lat, lon]
                    [bounds[1][1], bounds[1][0]],
                ],
                { padding: [40, 40], maxZoom: 14 }
            );
        }
    }, [locations, map]);

    return null;
}

/* ──────────── main component ──────────── */
export default function MapView({ locations, selectedLocationId, onSelectLocation }: MapViewProps) {
    const [tileKey, setTileKey] = useState<string>('maptiler_light');
    const tile = TILE_LAYERS[tileKey];

    return (
        <div className="relative w-full h-full">
            {/* Tile layer selector */}
            <div className="absolute top-3 left-3 z-[1000] bg-white rounded-lg shadow-md border border-gray-200">
                <select
                    value={tileKey}
                    onChange={(e) => setTileKey(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
                >
                    {Object.entries(TILE_LAYERS).map(([key, layer]) => (
                        <option key={key} value={key}>
                            {layer.label}
                        </option>
                    ))}
                </select>
            </div>

            <MapContainer
                center={[58.8, 25.0]}
                zoom={7}
                className="w-full h-full"
                zoomControl={true}
            >
                <TileLayer
                    key={tileKey}
                    url={tile.url}
                    attribution={tile.attribution}
                />

                <FitBounds locations={locations} />
                <FlyToSelected locations={locations} selectedLocationId={selectedLocationId} />

                {/* Cable polylines */}
                {locations
                    .filter((loc) => loc.elecLat != null && loc.elecLon != null)
                    .map((loc) => (
                        <Polyline
                            key={`cable-${loc.locationId}`}
                            positions={[
                                [loc.screenLat, loc.screenLon],
                                [loc.elecLat!, loc.elecLon!],
                            ]}
                            pathOptions={{
                                color: STATUS_COLORS[loc.status as LocationStatus] || STATUS_COLORS['Ülevaatamisel'],
                                weight: 2,
                                dashArray: '6 4',
                                opacity: 0.7,
                            }}
                        />
                    ))}

                {/* Markers */}
                {locations.map((loc) => {
                    const color = STATUS_COLORS[loc.status as LocationStatus] || STATUS_COLORS['Ülevaatamisel'];
                    const isSelected = loc.locationId === selectedLocationId;
                    return (
                        <CircleMarker
                            key={loc.locationId}
                            center={[loc.screenLat, loc.screenLon]}
                            radius={isSelected ? 10 : 7}
                            pathOptions={{
                                fillColor: color,
                                color: isSelected ? '#1d4ed8' : '#ffffff',
                                weight: isSelected ? 3 : 2,
                                fillOpacity: 0.9,
                                opacity: 1,
                            }}
                            eventHandlers={{
                                click: () => onSelectLocation(loc.locationId),
                            }}
                        >
                            <Tooltip direction="top" offset={[0, -8]}>
                                <span style={{ fontSize: 13, fontWeight: 500 }}>{loc.address}</span>
                            </Tooltip>
                        </CircleMarker>
                    );
                })}
            </MapContainer>
        </div>
    );
}
