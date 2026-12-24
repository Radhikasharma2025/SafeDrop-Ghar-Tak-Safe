# SafeDrop – "Ghar Tak Safe"

> **Reach Safe. Stay Connected.**

SafeDrop is a privacy-focused women's journey-safety assistant prototype. It monitors voluntarily started journeys, identifies unusual travel patterns, and checks on the user — so that if something happens and they can't ask for help themselves, trusted contacts have a chance to know and respond.

## Important Disclaimer

SafeDrop is a **prototype** for journey safety assistance. It does **not**:
- Guarantee personal safety
- Detect danger with certainty
- Replace local emergency services

In a real emergency, **contact your local emergency number directly**.

## Features

- **Voluntary Journey Monitoring** — Location is tracked only during an active journey, never in the background
- **Safety Check** — When an unusual pattern is detected, the app asks "Are you safe?" with I'm Safe / Need Help / SOS options
- **Trusted Contacts** — Users choose who receives safety information and what they see
- **Manual SOS** — Trigger a simulated emergency alert at any time
- **Simulated Anomaly Detection** — Route deviation, long stop, unexpected delay, destination mismatch
- **Demo Mode** — Full simulation without sign-up, including sample contacts and journey
- **Privacy Controls** — Location consent, data retention, approximate location in demo mode, delete data
- **Alert Center** — History of all simulated alerts with details
- **Trusted Contact Demo View** — See what a trusted contact would receive
- **Journey History** — Review completed journeys with summaries

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Backend/Database:** Supabase (PostgreSQL with Row Level Security)
- **Authentication:** Supabase email/password auth
- **Maps:** OpenStreetMap with Leaflet (no paid API key required)
- **Icons:** Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase project (already provisioned in this environment)

### Installation

```bash
npm install
```

### Environment Variables

The following are pre-populated in `.env` and do not need manual configuration:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Type Check

```bash
npm run typecheck
```

## Deployment

### Vercel

1. Push the repository to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
4. Deploy — Vercel auto-detects Vite

### Netlify

1. Push the repository to GitHub
2. Import the project in [Netlify](https://netlify.com)
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables
6. Deploy

## Database Schema

The Supabase database has these tables with Row Level Security enabled:

| Table | Purpose |
|-------|---------|
| `profiles` | User profile data (name, mobile, emergency & privacy preferences) |
| `trusted_contacts` | Emergency contacts with notification preferences |
| `journeys` | Journey records (start, destination, mode, status) |
| `journey_events` | Timeline events for each journey |
| `alerts` | Simulated alert records with recipients and shared location |

All tables are owner-scoped — users can only access their own data.

## Demo Flow

1. Open the landing page
2. Click "View Demo" or "Get Started" to register
3. View the dashboard
4. Go to Trusted Contacts (demo contacts pre-loaded)
5. Start a Safe Journey
6. View the active journey map with simulated route
7. Click "Simulate Route Deviation"
8. Respond to the safety check (I'm Safe / Need Help / SOS)
9. View the simulated alert and trusted contact demo view
10. Complete the journey
11. Review journey and alert history

## Privacy Principles

- Location is monitored **only** during an active journey
- Monitoring stops after journey completion
- No background tracking
- User controls who receives safety information
- Demo data is clearly labeled and not treated as real emergency data
- Users can delete all their data at any time

## License

This is a prototype project for demonstration purposes.
