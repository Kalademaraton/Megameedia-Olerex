'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import MapApp from '@/components/MapApp';
import { Location } from '@/lib/types';

export default function HomePage() {
  const [locations, setLocations] = useState<Location[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/parse-excel');
        if (!res.ok) {
          throw new Error('Viga andmete laadimisel');
        }
        const data = await res.json();

        if (data.warnings && data.warnings.length > 0) {
          data.warnings.forEach((w: string) => toast(w, { icon: '⚠️' }));
        }

        setLocations(data.locations);
        toast.success('Andmed laaditud');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Viga andmete laadimisel';
        setError(msg);
        toast.error(msg);
      }
    }

    loadData();
  }, []);

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold text-gray-800 mb-2">Viga</h1>
          <p className="text-sm text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  if (!locations) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-500">Andmete laadimine...</p>
        </div>
      </div>
    );
  }

  return <MapApp initialLocations={locations} />;
}
