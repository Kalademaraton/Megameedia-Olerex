import * as XLSX from 'xlsx';
import { Location } from './types';

function hashString(str: string): string {
    // Simple deterministic hash (djb2) for browser + node compatibility
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) + hash + str.charCodeAt(i)) & 0xffffffff;
    }
    return Math.abs(hash).toString(16).padStart(8, '0');
}

function generateLocationId(address: string, lat: number, lon: number): string {
    const input = `${address.trim()}|${lat}|${lon}`;
    return hashString(input);
}

function parseCoord(val: unknown): number | null {
    if (val === null || val === undefined || val === '') return null;
    const num = typeof val === 'number' ? val : parseFloat(String(val));
    return isNaN(num) ? null : num;
}

function cleanString(val: unknown): string {
    if (val === null || val === undefined) return '';
    return String(val).trim();
}

export interface ParseResult {
    locations: Location[];
    warnings: string[];
}

export function parseExcelBuffer(buffer: ArrayBuffer): ParseResult {
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: null,
    }) as unknown as unknown[][];

    return processRows(rows);
}

export function parseExcelFile(filePath: string): ParseResult {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: null,
    }) as unknown as unknown[][];

    return processRows(rows);
}

function processRows(rows: unknown[][]): ParseResult {
    const locations: Location[] = [];
    const warnings: string[] = [];

    // Skip header row (row 0), process data rows
    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.every((cell) => cell === null || cell === undefined || cell === '')) {
            continue; // Skip empty rows
        }

        // Columns: A=col0, B=col1, C=col2, D=col3, E=col4, F=col5, G=col6, H=col7, I=col8
        // Excel headers say A=longitude, B=latitude but actual data is swapped
        // Values ~58-59 are latitude (Estonia), ~24-26 are longitude
        const colA = parseCoord(row[0]);
        const colB = parseCoord(row[1]);
        const colC = parseCoord(row[2]);
        const colD = parseCoord(row[3]);
        const comment = cleanString(row[4]);
        const address = cleanString(row[5]);
        const screenLink = cleanString(row[6]) || null;
        const elecLink = cleanString(row[7]) || null;
        const katastrikaartLink = cleanString(row[8]) || null;

        if (colA === null || colB === null) {
            if (address) {
                warnings.push(`Puudulikud koordinaadid real ${i + 1}`);
            }
            continue;
        }

        // Determine which is lat and which is lon based on value range
        // Estonian latitude: 57.5 - 59.7, longitude: 21.5 - 28.2
        let screenLat: number;
        let screenLon: number;
        if (colA > 50) {
            // colA looks like latitude
            screenLat = colA;
            screenLon = colB;
        } else {
            // colA looks like longitude
            screenLat = colB;
            screenLon = colA;
        }

        let elecLat: number | null = null;
        let elecLon: number | null = null;
        if (colC !== null && colD !== null) {
            if (colC > 50) {
                elecLat = colC;
                elecLon = colD;
            } else {
                elecLat = colD;
                elecLon = colC;
            }
        }

        const locationId = generateLocationId(address, screenLat, screenLon);

        locations.push({
            locationId,
            address,
            screenLat,
            screenLon,
            elecLat,
            elecLon,
            originalComment: comment,
            userComment: comment,
            status: 'Ülevaatamisel',
            complexity: 3,
            screenLink,
            elecLink,
            katastrikaartLink,
        });
    }

    return { locations, warnings };
}
