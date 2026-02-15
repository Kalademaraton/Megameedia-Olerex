import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

let _supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
    if (!isSupabaseConfigured()) return null;
    if (!_supabase) {
        _supabase = createClient(supabaseUrl, supabaseAnonKey);
    }
    return _supabase;
}

// Keep a non-null getter for internal use where we already checked config
export function getSupabaseOrThrow(): SupabaseClient {
    const client = getSupabase();
    if (!client) throw new Error('Supabase pole seadistatud');
    return client;
}

export function isSupabaseConfigured(): boolean {
    return (
        supabaseUrl.length > 0 &&
        supabaseAnonKey.length > 0 &&
        supabaseUrl !== 'your_supabase_url_here' &&
        supabaseUrl.startsWith('http')
    );
}
