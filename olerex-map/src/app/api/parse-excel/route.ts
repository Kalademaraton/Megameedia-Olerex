import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import * as XLSX from 'xlsx';
import { Location } from '@/lib/types';

function hashString(str: string): string {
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

export async function GET() {
    try {
        const filePath = path.join(process.cwd(), 'data', 'Olerex.xlsx');

        if (!fs.existsSync(filePath)) {
            return NextResponse.json(
                { error: `Excel fail ei leitud: ${filePath}` },
                { status: 404 }
            );
        }

        const fileBuffer = fs.readFileSync(filePath);
        const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, {
            header: 1,
            defval: null,
        }) as unknown as unknown[][];

        const locations: Location[] = [];
        const warnings: string[] = [];

        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            if (!row || row.every((cell: unknown) => cell === null || cell === undefined || cell === '')) {
                continue;
            }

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

            let screenLat: number;
            let screenLon: number;
            if (colA > 50) {
                screenLat = colA;
                screenLon = colB;
            } else {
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

        return NextResponse.json({ locations, warnings });
    } catch (error) {
        console.error('Excel parsing error:', error);
        return NextResponse.json(
            { error: 'Viga Exceli faili lugemisel' },
            { status: 500 }
        );
    }
}
