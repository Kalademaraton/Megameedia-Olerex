# Olerex DOOH Ekraanide Paigaldusplaan

Interactive web map for planning DOOH screen placements at Olerex gas stations.

## Tech Stack

- **Next.js** (App Router) + TypeScript
- **Leaflet + react-leaflet** — interactive map with OpenStreetMap tiles (free, no API key)
- **Supabase** (Postgres) — persistence & shareable URLs
- **Tailwind CSS** — styling
- **xlsx** — Excel parsing

## Setup

### 1. Clone & Install

```bash
cd olerex-map
npm install
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/migration.sql`
3. Copy your project URL and anon key from **Settings → API**

### 3. Environment Variables

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your_anon_key
```

> **Note:** No Mapbox token is needed — the app uses free OpenStreetMap tiles via Leaflet.

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push repo to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Add the 2 environment variables in Vercel settings
4. Deploy

## How It Works

### Routes

| Route | Description |
|-------|-------------|
| `/` | Loads Excel data into a draft map (unsaved) |
| `/m/<id>` | Loads a saved map session from Supabase |

### Saving & Sharing

- **Salvesta** — saves current state to Supabase (creates new map on first save, updates on subsequent saves)
- **Salvesta koopia** — always creates a brand new map copy with a new URL
- After saving, the shareable URL `/m/<id>` is displayed and can be copied

### Data Source

The app reads `data/Olerex.xlsx` on the server. You can also upload a new Excel file via the UI.

### Excel Format

| Column | Content |
|--------|---------|
| A | Screen latitude |
| B | Screen longitude |
| C | Electricity latitude |
| D | Electricity longitude |
| E | Comment |
| F | Address |
| G | Screen Google Maps link |
| H | Electricity Google Maps link |
| I | Katastrikaart link |

## Supabase Schema

See `supabase/migration.sql` for the full schema. Two tables:

- `maps` — map sessions with UUID IDs
- `map_locations` — individual location data with status, comments, complexity
