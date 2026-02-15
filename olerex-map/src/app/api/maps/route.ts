import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseOrThrow, isSupabaseConfigured } from '@/lib/supabase';
import { Location, MapLocationRow } from '@/lib/types';

// POST: Create a new map session
export async function POST(request: NextRequest) {
    if (!isSupabaseConfigured()) {
        return NextResponse.json(
            { error: 'Supabase pole seadistatud' },
            { status: 500 }
        );
    }

    try {
        const supabase = getSupabaseOrThrow();
        const { locations, name } = (await request.json()) as {
            locations: Location[];
            name?: string;
        };

        // Create map record
        const { data: mapData, error: mapError } = await supabase
            .from('maps')
            .insert({ name: name || null })
            .select('id')
            .single();

        if (mapError || !mapData) {
            console.error('Map creation error:', mapError);
            return NextResponse.json(
                { error: 'Viga kaardi loomisel' },
                { status: 500 }
            );
        }

        const mapId = mapData.id;

        // Insert locations
        const locationRows: MapLocationRow[] = locations.map((loc) => ({
            map_id: mapId,
            location_id: loc.locationId,
            address: loc.address,
            screen_lon: loc.screenLon,
            screen_lat: loc.screenLat,
            elec_lon: loc.elecLon,
            elec_lat: loc.elecLat,
            original_comment: loc.originalComment,
            user_comment: loc.userComment,
            status: loc.status,
            complexity: loc.complexity,
            screen_link: loc.screenLink,
            elec_link: loc.elecLink,
            katastrikaart_link: loc.katastrikaartLink,
        }));

        // Batch insert locations
        const { error: locError } = await supabase
            .from('map_locations')
            .insert(locationRows);

        if (locError) {
            console.error('Location insert error:', locError);
            await supabase.from('maps').delete().eq('id', mapId);
            return NextResponse.json(
                { error: 'Viga asukohtade salvestamisel' },
                { status: 500 }
            );
        }

        return NextResponse.json({ mapId });
    } catch (error) {
        console.error('Save error:', error);
        return NextResponse.json(
            { error: 'Viga salvestamisel' },
            { status: 500 }
        );
    }
}
