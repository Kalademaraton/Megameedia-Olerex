'use client';

import { useState, useCallback, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import toast from 'react-hot-toast';
import { Location, LocationStatus } from '@/lib/types';
import Sidebar from '@/components/Sidebar';
import LocationPanel from '@/components/LocationPanel';
import SaveControls from '@/components/SaveControls';

// Dynamic import to avoid SSR issues with Leaflet
const MapView = dynamic(() => import('@/components/MapView'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <div className="text-gray-400 text-sm">Kaart laadib...</div>
        </div>
    ),
});

interface MapAppProps {
    initialLocations: Location[];
    initialMapId?: string | null;
}

export default function MapApp({ initialLocations, initialMapId = null }: MapAppProps) {
    const [locations, setLocations] = useState<Location[]>(initialLocations);
    const [statusFilter, setStatusFilter] = useState<LocationStatus | 'Kõik'>('Kõik');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
    const [mapId, setMapId] = useState<string | null>(initialMapId);
    const [isSaving, setIsSaving] = useState(false);
    const [showUpload, setShowUpload] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const filteredLocations = useMemo(() => {
        let filtered = locations;

        if (statusFilter !== 'Kõik') {
            filtered = filtered.filter((l) => l.status === statusFilter);
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            filtered = filtered.filter((l) => l.address.toLowerCase().includes(q));
        }

        return filtered;
    }, [locations, statusFilter, searchQuery]);

    const selectedLocation = locations.find((l) => l.locationId === selectedLocationId) || null;

    const handleSelectLocation = useCallback((locationId: string) => {
        setSelectedLocationId(locationId);
    }, []);

    const handleUpdateLocation = useCallback((updated: Location) => {
        setLocations((prev) =>
            prev.map((l) => (l.locationId === updated.locationId ? updated : l))
        );
    }, []);

    const handleClosePanel = useCallback(() => {
        setSelectedLocationId(null);
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            if (mapId) {
                // Update existing map
                const res = await fetch(`/api/maps/${mapId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ locations }),
                });
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.error || 'Viga salvestamisel');
                }
                toast.success('Salvestatud');
            } else {
                // Create new map
                const res = await fetch('/api/maps', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ locations }),
                });
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.error || 'Viga salvestamisel');
                }
                setMapId(data.mapId);
                // Update URL without reload
                window.history.pushState({}, '', `/m/${data.mapId}`);
                toast.success('Salvestatud');
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Viga salvestamisel');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveCopy = async () => {
        setIsSaving(true);
        try {
            const res = await fetch('/api/maps', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ locations }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Viga salvestamisel');
            }
            setMapId(data.mapId);
            window.history.pushState({}, '', `/m/${data.mapId}`);
            toast.success('Koopia salvestatud');
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Viga salvestamisel');
        } finally {
            setIsSaving(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const buffer = await file.arrayBuffer();
            // Dynamic import parseExcelBuffer for client-side
            const { parseExcelBuffer } = await import('@/lib/parseExcel');
            const result = parseExcelBuffer(buffer);

            if (result.warnings.length > 0) {
                result.warnings.forEach((w) => toast(w, { icon: '⚠️' }));
            }

            setLocations(result.locations);
            setMapId(null);
            setSelectedLocationId(null);
            setStatusFilter('Kõik');
            setSearchQuery('');
            setShowUpload(false);
            toast.success('Andmed laaditud');
        } catch {
            toast.error('Viga faili lugemisel');
        }
    };

    return (
        <div className="app-container">
            {/* Top Bar */}
            <SaveControls
                mapId={mapId}
                isSaving={isSaving}
                onSave={handleSave}
                onSaveCopy={handleSaveCopy}
            />

            {/* Main Content */}
            <div className="main-content">
                {/* Sidebar */}
                <div className="sidebar-container">
                    <Sidebar
                        locations={locations}
                        statusFilter={statusFilter}
                        setStatusFilter={setStatusFilter}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        filteredLocations={filteredLocations}
                        onSelectLocation={handleSelectLocation}
                        selectedLocationId={selectedLocationId}
                    />

                    {/* Upload Button */}
                    <div className="p-3 border-t border-gray-200">
                        <button
                            onClick={() => setShowUpload(!showUpload)}
                            className="w-full px-3 py-2 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition flex items-center justify-center gap-1.5"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            Lae üles uus Excel
                        </button>
                        {showUpload && (
                            <div className="mt-2">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".xlsx,.xls"
                                    onChange={handleFileUpload}
                                    className="w-full text-xs text-gray-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Map */}
                <div className="map-container">
                    <MapView
                        locations={filteredLocations}
                        selectedLocationId={selectedLocationId}
                        onSelectLocation={handleSelectLocation}
                    />
                </div>

                {/* Location Detail Panel */}
                {selectedLocation && (
                    <div className="detail-panel-container">
                        <LocationPanel
                            location={selectedLocation}
                            onUpdate={handleUpdateLocation}
                            onClose={handleClosePanel}
                        />
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className="app-footer">
                Olerex ekraanide paigaldusplaan
            </footer>
        </div>
    );
}
