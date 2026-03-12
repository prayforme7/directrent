# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: JWT (jsonwebtoken + bcryptjs)

## Application

**DirectRent** — A landlord-to-tenant rental marketplace where only verified landlords can list properties directly without agents.

### Features
- Landing page with hero, city search, and featured listings
- Property listings with filters (city, price, bedrooms, type)
- Property detail page with image gallery, amenities, and inquiry form
- User registration/login (tenant or landlord roles)
- Landlord verification system (ID submission → instant approval)
- Landlord dashboard: manage listings, view inquiries
- Tenant dashboard: view sent inquiries
- Verified landlord badge on all profiles and property cards

### Sample Data
- 3 verified landlords (Lagos & Abuja)
- 6 property listings (apartments, houses, condos, studios, townhouses)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── direct-rent/        # React + Vite frontend (DirectRent)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema

### Tables
- **users** — tenants, landlords, admins with role & verification status
- **properties** — property listings linked to landlord users
- **inquiries** — tenant inquiries about properties

### Enums
- `user_role`: tenant | landlord | admin
- `verification_status`: none | pending | approved | rejected
- `property_type`: apartment | house | condo | townhouse | studio
- `inquiry_status`: pending | responded | closed

## API Routes

### Users (`/api/users`)
- `POST /register` — register new user
- `POST /login` — login, returns JWT token
- `GET /me` — get current user (JWT required)
- `POST /verify-landlord` — submit landlord verification (auto-approves)
- `GET /landlords` — list all verified landlords

### Properties (`/api/properties`)
- `GET /` — list properties with filters
- `POST /` — create property (verified landlords only)
- `GET /:id` — get property detail with landlord info
- `PUT /:id` — update property (owner only)
- `DELETE /:id` — delete property (owner only)

### Inquiries (`/api/inquiries`)
- `GET /` — list inquiries for current user
- `POST /` — send inquiry about a property
- `PUT /:id` — update inquiry status

## Frontend Pages
- `/` — Home (hero, search, featured listings)
- `/properties` — Browse all properties with filters
- `/properties/:id` — Property detail
- `/login` — Login page
- `/register` — Register page (choose tenant or landlord)
- `/dashboard` — User dashboard (landlords see listings & inquiries; tenants see inquiries)
- `/landlord/verify` — Landlord verification form
- `/landlord/new-listing` — Create new property listing

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`.

- **Always typecheck from the root** — run `pnpm run typecheck`
- `pnpm run build` — runs typecheck first, then recursively runs build

## Key Commands

- `pnpm --filter @workspace/api-server run dev` — run API server
- `pnpm --filter @workspace/direct-rent run dev` — run frontend
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client
- `pnpm --filter @workspace/db run push` — push DB schema changes
