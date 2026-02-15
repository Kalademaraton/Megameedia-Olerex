'use client';

import { useState, useMemo } from 'react';
import { Location, LocationStatus, STATUS_COLORS } from '@/lib/types';

interface SidebarProps {
    locations: Location[];
    statusFilter: LocationStatus | 'Kõik';
    setStatusFilter: (filter: LocationStatus | 'Kõik') => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    filteredLocations: Location[];
    onSelectLocation: (locationId: string) => void;
    selectedLocationId: string | null;
}

const FILTER_OPTIONS: { label: string; value: LocationStatus | 'Kõik' }[] = [
    { label: 'Kõik', value: 'Kõik' },
    { label: 'Kinnitatud', value: 'Kinnitatud' },
    { label: 'Ülevaatamisel', value: 'Ülevaatamisel' },
    { label: 'Tagasilükatud', value: 'Tagasilükatud' },
];

export default function Sidebar({
    locations,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    filteredLocations,
    onSelectLocation,
    selectedLocationId,
}: SidebarProps) {

    const statusDotColor = (status: LocationStatus) => STATUS_COLORS[status];

    return (
        <div className="sidebar">
            {/* Search */}
            <div className="p-4 border-b border-gray-200">
                <input
                    type="text"
                    placeholder="Otsi aadressi..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                />
            </div>

            {/* Status Filter */}
            <div className="p-4 border-b border-gray-200">
                <div className="flex flex-wrap gap-2">
                    {FILTER_OPTIONS.map((option) => (
                        <button
                            key={option.value}
                            onClick={() => setStatusFilter(option.value)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${statusFilter === option.value
                                ? 'bg-gray-800 text-white shadow-sm'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {option.value !== 'Kõik' && (
                                <span
                                    className="inline-block w-2 h-2 rounded-full mr-1.5"
                                    style={{ backgroundColor: STATUS_COLORS[option.value as LocationStatus] }}
                                />
                            )}
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Count */}
            <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-100">
                Leiti <span className="font-semibold text-gray-700">{filteredLocations.length}</span> asukohta
            </div>

            {/* Location List */}
            <div className="flex-1 overflow-y-auto">
                {filteredLocations.map((loc) => (
                    <button
                        key={loc.locationId}
                        onClick={() => onSelectLocation(loc.locationId)}
                        className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-blue-50 transition-colors ${selectedLocationId === loc.locationId ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                            }`}
                    >
                        <div className="flex items-start gap-2">
                            <span
                                className="mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0"
                                style={{ backgroundColor: statusDotColor(loc.status) }}
                            />
                            <div className="min-w-0">
                                <div className="text-sm font-medium text-gray-800 truncate">
                                    {loc.address}
                                </div>
                                <div className="text-xs text-gray-400 mt-0.5">
                                    {loc.status} · Keerukus {loc.complexity}/5
                                </div>
                                {loc.userComment && (
                                    <div className="text-xs text-gray-400 mt-0.5 truncate">
                                        {loc.userComment}
                                    </div>
                                )}
                            </div>
                        </div>
                    </button>
                ))}
                {filteredLocations.length === 0 && (
                    <div className="p-6 text-center text-sm text-gray-400">
                        Asukohti ei leitud
                    </div>
                )}
            </div>
        </div>
    );
}
