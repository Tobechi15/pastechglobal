# PASTECH Global Technical Nig. — Industrial Supply Platform

Full-stack website and operations portal for PASTECH Global Technical Nig., built with the Next.js App Router, PostgreSQL, Prisma, Auth.js and Tailwind CSS. The public catalogue is quotation-driven (no fixed prices) with direct WhatsApp ordering, and the admin portal covers products, categories, enquiries, staff permissions, activity auditing and company settings.

## Stack

- **Next.js 15** (App Router, Server Components, Server Actions, Route Handlers)
- **React 19 + TypeScript**
- **Tailwind CSS** with shadcn/ui primitives and Lucide icons
- **PostgreSQL 16 + Prisma 6**
- **Auth.js v5** credentials provider, JWT sessions, bcrypt password hashing
- **Zod** validation on every mutation, client and server
- **Cloudinary** signed direct uploads for product/category images and datasheets
- **TanStack Query + React Hook Form** available for interactive client surfaces

## Local setup

### 1. Requirements

- Node.js 20+
- Docker (or any PostgreSQL 16 instance)
- npm

### 2. Install dependencies

```bash
npm install
```

### 3. Start PostgreSQL

```bash
docker run --name pastel-pg \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=pastel_global \
  -p 5432:5432 \
  -d postgres:16
```

If the container already exists, start it with `docker start pastel-pg`.

### 4. Configure environment

```bash
cp .env.example .env
```

Generate a secret and fill in the values:

```bash
openssl rand -base64 32
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string. Use `127.0.0.1` rather than `localhost` on Windows. |
| `AUTH_SECRET` | Yes | Auth.js signing/encryption secret. |
| `AUTH_TRUST_HOST` | Yes | Set to `true` behind a proxy or on Vercel. |
| `NEXT_PUBLIC_APP_URL` | Recommended | Canonical public URL. |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | For uploads | Server API key used for signing. |
| `CLOUDINARY_API_SECRET` | For uploads | Server API secret. Never expose publicly. |
| `SEED_OWNER_EMAIL` | Seed only | Initial owner login. Defaults to `owner@pastelglobal.com`. |
| `SEED_OWNER_PASSWORD` | Seed only | Initial owner password. Change it after first sign-in. |
| `SEED_OWNER_NAME` | Seed only | Display name for the owner account. |

Uploads intentionally return **503** until the three Cloudinary variables are set. Catalogue browsing, product CRUD without new media, enquiries, staff and settings all work without Cloudinary.

### 5. Create the schema and seed

```bash
npm run db:deploy   # applies prisma/migrations
npm run db:seed     # roles, permissions, staff, categories, products, enquiries, settings
```

For schema changes during development use `npm run db:migrate`.

### 6. Run

```bash
npm run dev
```

Open http://localhost:3000. Admin portal: http://localhost:3000/login.

### Seeded accounts

| Account | Role | Password |
| --- | --- | --- |
| `owner@pastelglobal.com` | Super Admin / Owner | `ChangeMe!2026` |
| `elena@pastelglobal.com` | Administrator | `Staff!2026` |
| `priya@pastelglobal.com` | Product Manager | `Staff!2026` |
| `hannah@pastelglobal.com` | Sales Staff | `Staff!2026` |
| `rashid@pastelglobal.com` | Sales Staff | `Staff!2026` |
| `tomas@pastelglobal.com` | Content Editor | `Staff!2026` |

**Change these passwords in production.** The seed is idempotent: it recreates the demo catalogue/enquiries and resets the demo accounts, but does not delete accounts or products created through the UI.

## Architecture

```
src/
  app/
    (public)/            Home, about, catalogue, categories, product detail, contact, quote
    admin/               Dashboard, products, categories, enquiries, staff, activity, settings
    actions/             Server Actions (auth, products, categories, enquiries, staff, settings, public forms)
    api/auth/            Auth.js handlers
    api/uploads/         Signed Cloudinary upload + verification endpoints
  components/
    public/              Public header/footer, product card, gallery, RFQ and contact forms
    admin/               Admin shell, forms, media managers, permissions editor, settings
  lib/
    auth-user.ts         Fresh user + effective permission resolution
    authz.ts             Page/action guards
    permissions.ts       Permission catalogue and role baselines
    validations.ts       Zod schemas shared by client and server
    cloudinary.ts        Signing, verification and safe deletion
    activity.ts          Non-blocking audit logging
prisma/
  schema.prisma          Data model
  seed.ts                Demo data
  migrations/            SQL migrations
```

### Authentication and RBAC

- Passwords are hashed with bcrypt (cost 12).
- Sessions are JWT-based; on every request `getCurrentUser` reloads the account, roles and permissions from the database. Deactivation or permission changes take effect immediately.
- Middleware only checks that a session cookie exists. Every page and action performs a real server-side permission check.
- Roles are cumulative. `UserPermission` rows add an explicit allow or deny per user; **deny always wins**.
- Only the owner (Super Admin) can edit permission overrides or create/assign Super Admins. The last active Super Admin cannot be deactivated or demoted.
- Users with `product:edit` but without `product:publish` may edit live products but cannot publish, unpublish or archive them.

Permission keys cover catalogue, categories, enquiries, staff/roles, settings and audit access. See `src/lib/permissions.ts`.

### Image and datasheet uploads

The browser requests a signature from `/api/uploads/sign`, uploads directly to Cloudinary with progress reporting, then posts the returned `publicId` to `/api/uploads/verify`. The server verifies the asset's folder, format and size before it is linked. Removed images/datasheets are destroyed with the Cloudinary Admin API. Seed assets are site-relative paths and remain valid without Cloudinary.

### Audit trail

Product, category, enquiry, staff, settings and authentication events are written to `ActivityLog` with actor, entity, summary, IP and user agent. Enquiry status changes also create `EnquiryStatusHistory`; assignments keep a separate assignment trail. Logging failures never block the underlying mutation.

## Deployment (Vercel + managed PostgreSQL)

1. Create a PostgreSQL database (Vercel Postgres, Neon, Supabase, RDS, etc.) and copy its pooled connection string.
2. Import the repository into Vercel and set all environment variables from `.env.example`, including `AUTH_SECRET`, `AUTH_TRUST_HOST=true`, `NEXT_PUBLIC_APP_URL` and the Cloudinary keys.
3. In the build settings, use `npm run build`. Run migrations as a release/deploy step:
   ```bash
   npx prisma migrate deploy
   ```
4. Seed once against production:
   ```bash
   npx prisma db seed
   ```
   Then sign in as the owner and change the password immediately. Remove or rotate `SEED_OWNER_PASSWORD` afterwards.
5. Configure a Cloudinary upload preset only if you add unsigned uploads; this app uses signed uploads, so no unsigned preset is required.

Production notes:

- Rate limiting for credentials and public forms is in-memory per instance. For multi-instance deployments, back both counters with Redis/Upstash.
- Use a pooled database URL in serverless environments and keep `connection_limit` appropriate for the provider.
- Uploaded assets live in Cloudinary; database backups alone will not restore media.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server with Turbopack (faster first-visit compilation) |
| `npm run build` | Prisma generate + production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript with no emit |
| `npm run lint` | ESLint (Next.js) |
| `npm run db:generate` | Regenerate Prisma Client |
| `npm run db:migrate` | Create/apply a development migration |
| `npm run db:deploy` | Apply committed migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Prisma Studio |

## Verification checklist

The following flows are implemented and were exercised against a seeded PostgreSQL database:

- Public pages render live data: home, about, catalogue search/filter/sort/pagination, categories, product detail gallery/specs/availability, contact, quote.
- Credentials sign-in; unauthenticated `/admin` redirects to login; deactivated accounts are rejected.
- Role restrictions: Sales Staff cannot open staff/settings/product-create screens; upload signing returns 403 without asset permissions.
- Owner product creation with image, specification and variation records; drafts are hidden from the public product page.
- Enquiry status transition with status history and audit entry; staff assignment with assignment trail; internal note creation.
- Staff creation with bcrypt hash; owner-granted per-user `user:view` override becomes effective immediately; unauthorised staff creation is rejected server-side.
- Company settings persist to PostgreSQL and revalidate the public site.
- Cloudinary signing correctly returns 503 while credentials are absent; configure the three keys to enable real uploads.

Automated browser end-to-end tests are not included; the above was verified through the production server plus direct database assertions.

During development Next.js still compiles a route the first time it is visited. Turbopack (enabled in `npm run dev`) makes this substantially faster. For browsing without any compile overlay, run `npm run build && npm start`.

## Design reference

The visual system follows the supplied `UI_design` references: navy (`#0F2744`), safety orange public CTAs, signal blue admin actions, Chivo/Inter/Space Grotesk typography and the industrial editorial layout. Reference imagery is stored in `public/images/reference/` for the demo catalogue.
