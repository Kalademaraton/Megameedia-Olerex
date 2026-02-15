'use client';

import { useState } from 'react';

interface SaveControlsProps {
    mapId: string | null;
    isSaving: boolean;
    onSave: () => void;
    onSaveCopy: () => void;
}

export default function SaveControls({ mapId, isSaving, onSave, onSaveCopy }: SaveControlsProps) {
    const [copied, setCopied] = useState(false);

    const shareUrl = mapId
        ? `${window.location.origin}/m/${mapId}`
        : null;

    const copyUrl = () => {
        if (shareUrl) {
            navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="save-controls">
            <div className="flex items-center gap-3">
                {/* Logo / Title */}
                <div className="flex items-center gap-2 mr-auto">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-sm">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <span className="text-sm font-semibold text-gray-700 hidden sm:inline">
                        Olerex DOOH Plaan
                    </span>
                </div>

                {/* Share URL */}
                {shareUrl && (
                    <div className="hidden md:flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-1.5">
                        <span className="text-xs text-gray-500 truncate max-w-[250px]">
                            {shareUrl}
                        </span>
                        <button
                            onClick={copyUrl}
                            className="text-xs text-blue-500 hover:text-blue-700 font-medium transition"
                        >
                            {copied ? '✓ Kopeeritud' : 'Kopeeri'}
                        </button>
                    </div>
                )}

                {/* Buttons */}
                <button
                    onClick={onSave}
                    disabled={isSaving}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white text-sm font-medium rounded-lg shadow-sm transition-all"
                >
                    {isSaving ? 'Salvestamine...' : 'Salvesta'}
                </button>

                <button
                    onClick={onSaveCopy}
                    disabled={isSaving}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-800 disabled:bg-gray-400 text-white text-sm font-medium rounded-lg shadow-sm transition-all"
                >
                    Salvesta koopia
                </button>
            </div>
        </div>
    );
}
