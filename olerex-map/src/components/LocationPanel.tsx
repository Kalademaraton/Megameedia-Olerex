'use client';

import { Location, LocationStatus, STATUS_OPTIONS } from '@/lib/types';

interface LocationPanelProps {
    location: Location;
    onUpdate: (updated: Location) => void;
    onClose: () => void;
}

export default function LocationPanel({ location, onUpdate, onClose }: LocationPanelProps) {

    const handleStatusChange = (status: LocationStatus) => {
        onUpdate({ ...location, status });
    };

    const handleCommentChange = (userComment: string) => {
        onUpdate({ ...location, userComment });
    };

    const handleComplexityChange = (complexity: number) => {
        onUpdate({ ...location, complexity });
    };

    const hasElec = location.elecLat !== null && location.elecLon !== null;

    return (
        <div className="location-panel">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-800 truncate pr-2">
                    {location.address}
                </h2>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 transition p-1"
                    aria-label="Sulge"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="p-4 space-y-5 overflow-y-auto flex-1">
                {/* Aadress */}
                <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                        Aadress
                    </label>
                    <div className="text-sm text-gray-800">{location.address}</div>
                </div>

                {/* Staatus */}
                <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                        Staatus
                    </label>
                    <select
                        value={location.status}
                        onChange={(e) => handleStatusChange(e.target.value as LocationStatus)}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                    >
                        {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Kommentaar */}
                <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                        Kommentaar
                    </label>
                    <textarea
                        value={location.userComment}
                        onChange={(e) => handleCommentChange(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition resize-none"
                        placeholder="Lisa kommentaar..."
                    />
                    {location.originalComment && location.originalComment !== location.userComment && (
                        <div className="mt-1.5 text-xs text-gray-400">
                            Algne: {location.originalComment}
                        </div>
                    )}
                </div>

                {/* Paigalduse keerukus */}
                <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                        Paigalduse keerukus
                    </label>
                    <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <button
                                key={n}
                                onClick={() => handleComplexityChange(n)}
                                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${location.complexity === n
                                        ? 'bg-blue-500 text-white shadow-sm'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                {n}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Elektri info */}
                {!hasElec && (
                    <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <svg className="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        <span className="text-xs text-amber-700">Elektri asukoht puudub</span>
                    </div>
                )}

                {/* Links */}
                <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                        Lingid
                    </label>
                    <div className="space-y-2">
                        {location.screenLink && (
                            <a
                                href={location.screenLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm text-blue-600 transition"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                Ava Google asukoht (ekraan)
                            </a>
                        )}
                        {location.elecLink && (
                            <a
                                href={location.elecLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm text-blue-600 transition"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                Ava Google asukoht (elekter)
                            </a>
                        )}
                        {location.katastrikaartLink && (
                            <a
                                href={location.katastrikaartLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm text-blue-600 transition"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                Ava Katastrikaart
                            </a>
                        )}
                    </div>
                </div>

                {/* Coordinates */}
                <div className="text-xs text-gray-400 pt-2 border-t border-gray-100">
                    <div>Ekraan: {location.screenLat.toFixed(6)}, {location.screenLon.toFixed(6)}</div>
                    {hasElec && (
                        <div>Elekter: {location.elecLat!.toFixed(6)}, {location.elecLon!.toFixed(6)}</div>
                    )}
                </div>
            </div>
        </div>
    );
}
