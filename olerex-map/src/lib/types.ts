export type LocationStatus = 'Kinnitatud' | 'Ülevaatamisel' | 'Tagasilükatud';

export interface Location {
    locationId: string;
    address: string;
    screenLat: number;
    screenLon: number;
    elecLat: number | null;
    elecLon: number | null;
    originalComment: string;
    userComment: string;
    status: LocationStatus;
    complexity: number;
    screenLink: string | null;
    elecLink: string | null;
    katastrikaartLink: string | null;
}

export interface MapSession {
    id: string;
    name: string | null;
    createdAt: string;
    updatedAt: string;
    locations: Location[];
}

export interface MapLocationRow {
    id?: string;
    map_id: string;
    location_id: string;
    address: string;
    screen_lon: number;
    screen_lat: number;
    elec_lon: number | null;
    elec_lat: number | null;
    original_comment: string | null;
    user_comment: string | null;
    status: LocationStatus;
    complexity: number;
    screen_link: string | null;
    elec_link: string | null;
    katastrikaart_link: string | null;
}

export const STATUS_COLORS: Record<LocationStatus, string> = {
    Kinnitatud: '#22c55e',
    Ülevaatamisel: '#eab308',
    Tagasilükatud: '#ef4444',
};

export const STATUS_OPTIONS: LocationStatus[] = [
    'Kinnitatud',
    'Ülevaatamisel',
    'Tagasilükatud',
];
