# Omni Notification Frontend

Professional Next.js console for your Omni Notification Service backend.

## Features

- Create email notifications (`POST /notify`)
- Check status (`GET /notify/{id}/status`)
- Trigger resend (`POST /notify/{id}/resend`)
- View audit timeline (`GET /notify/{id}/history`)
- Backend proxy routes in Next.js to avoid browser CORS issues

## Prerequisites

- Node.js 20+
- Backend stack running from `notify_back` (`docker compose up --build -d`)

## Environment

The frontend proxies requests through Next.js API routes.

Create `.env.local` (optional):

```env
NOTIFY_API_BASE_URL=http://localhost:8080
```

If omitted, the default backend URL is `http://localhost:8080`.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
npm run start
```

## Project Notes

- UI page: `app/page.tsx`
- Global theme/styles: `app/globals.css`
- Proxy create route: `app/api/notify/route.ts`
- Proxy status route: `app/api/notify/[id]/status/route.ts`
- Proxy resend route: `app/api/notify/[id]/resend/route.ts`
- Proxy history route: `app/api/notify/[id]/history/route.ts`
