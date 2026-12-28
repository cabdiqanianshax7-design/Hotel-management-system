# Hotel-management-system

A standalone hotel management system (Next.js 15, TypeScript, Tailwind CSS, Prisma + SQLite) matching the provided black/gold dashboard design.

## Features
- Login / register with secure cookie session (scrypt + HMAC-SHA256)
- Dashboard with stats, booking chart, room status, recent bookings
- Rooms, Reservations, Guests CRUD with search + pagination
- Payments, Reports, Settings pages
- Seeded demo data matching the screenshots

## Setup
```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Open http://localhost:3000

## Demo login
- Email: `admin@hotel.com`
- Password: `admin123`