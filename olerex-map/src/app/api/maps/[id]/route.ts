import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseOrThrow, isSupabaseConfigured } from '@/lib/supabase';
import { Location, MapLocationRow } from '@/lib/types';

// GET: Fetch a map session by ID
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    if (!isSupabaseConfigured()) {
        return NextResponse.json(
            { error: 'Supabase pole seadistatud' },
            { status: 500 }
        );
    }

    try {
        const supabase = getSupabaseOrThrow();

        // Fetch map
        const { data: mapData, error: mapError } = await supabase
            .from('maps')
            .select('*')
            .eq('id', id)
            .single();

        if (mapError || !mapData) {
            return NextResponse.json(
                { error: 'Kaarti ei leitud' },
                { status: 404 }
            );
        }

        // Fetch locations
        const { data: locData, error: locError } = await supabase
            .from('map_locations')
            .select('*')
            .eq('map_id', id)
            .order('address');

        if (locError) {
            console.error('Location fetch error:', locError);
            return NextResponse.json(
                { error: 'Viga asukohtade laadimisel' },
                { status: 500 }
            );
        }

        const locations: Location[] = (locData || []).map((row: MapLocationRow) => ({
            locationId: row.location_id,
            address: row.address,
            screenLat: row.screen_lat,
            screenLon: row.screen_lon,
            elecLat: row.elec_lat,
            elecLon: row.elec_lon,
            originalComment: row.original_comment || '',
            userComment: row.user_comment || '',
            status: row.status,
            complexity: row.complexity,
            screenLink: row.screen_link,
            elecLink: row.elec_link,
            katastrikaartLink: row.katastrikaart_link,
        }));

        return NextResponse.json({
            id: mapData.id,
            name: mapData.name,
            createdAt: mapData.created_at,
            updatedAt: mapData.updated_at,
            locations,
        });
    } catch (error) {
        console.error('Fetch error:', error);
        return NextResponse.json(
            { error: 'Viga andmete laadimisel' },
            { status: 500 }
        );
    }
}

// PUT: Update locations for an existing map
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    if (!isSupabaseConfigured()) {
        return NextResponse.json(
            { error: 'Supabase pole seadistatud' },
            { status: 500 }
        );
    }

    try {
        const supabase = getSupabaseOrThrow();
        const { locations } = (await request.json()) as { locations: Location[] };

        // Update the map's updated_at
        const { error: mapUpdateError } = await supabase
            .from('maps')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', id);

        if (mapUpdateError) {
            console.error('Map update error:', mapUpdateError);
            return NextResponse.json(
                { error: 'Viga kaardi uuendamisel' },
                { status: 500 }
            );
        }

        // Upsert all locations
        const locationRows: MapLocationRow[] = locations.map((loc) => ({
            map_id: id,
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

        const { error: upsertError } = await supabase
            .from('map_locations')
            .upsert(locationRows, {
                onConflict: 'map_id,location_id',
            });

        if (upsertError) {
            console.error('Upsert error:', upsertError);
            return NextResponse.json(
                { error: 'Viga asukohtade uuendamisel' },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Update error:', error);
        return NextResponse.json(
            { error: 'Viga salvestamisel' },
            { status: 500 }
        );
    }
}
