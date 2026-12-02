# PASTECH Global Technical Nig. — Industrial Supply Platform

Full-stack website and operations portal for PASTECH Global Technical Nig., built with the Next.js App Router, PostgreSQL, Prisma, Auth.js and Tailwind CSS. The public catalogue is quotation-driven (no fixed prices) with direct WhatsApp ordering, and the admin portal covers products, categories, enquiries, staff permissions, activity auditing and company settings.

## Stack

- **Next.js 15** (App Router, Server Components, Server Actions, Route Handlers)
- **React 19 + TypeScript**
- **Tailwind CSS** with shadcn/ui primitives and Lucide icons
- **PostgreSQL 16 + Prisma 6**
- **Auth.js v5** credentials provider, JWT sessions, bcrypt password hashing
- **Zod** validation on every mutation, client and server
- **Neon Object Storage** (S3-compatible) presigned direct uploads for product/category images and datasheets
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
| `AWS_ENDPOINT_URL_S3` | For uploads | Neon branch storage endpoint (`https://<branch>.storage.<cell>.<region>.aws.neon.tech`). |
| `AWS_REGION` | For uploads | Storage region, e.g. `us-east-2`. |
| `AWS_ACCESS_KEY_ID` | For uploads | Neon credential `token_id` with `storage:read` and `storage:write`. |
| `AWS_SECRET_ACCESS_KEY` | For uploads | Matching `s3_secret_access_key`. Never expose publicly. |
| `NEON_STORAGE_BUCKET` | For uploads | Bucket that holds images and datasheets. |
| `SEED_OWNER_EMAIL` | Seed only | Initial owner login. Defaults to `owner@pastelglobal.com`. |
| `SEED_OWNER_PASSWORD` | Seed only | Initial owner password. Change it after first sign-in. |
| `SEED_OWNER_NAME` | Seed only | Display name for the owner account. |

Uploads intentionally return **503** until the five Neon Object Storage variables are set. Catalogue browsing, product CRUD without new media, enquiries, staff and settings all work without object storage.

### Object storage bucket

Media is served from a `public_read` bucket so stored URLs stay valid. Create it and pull the branch credentials once, then apply the CORS rules browsers need for direct uploads:

```bash
neon buckets create pastel-global-media --access-level public_read
neon env pull          # writes AWS_ENDPOINT_URL_S3, AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
npm run storage:setup  # verifies the bucket and allows PUT/GET from NEXT_PUBLIC_APP_URL
```

Set `NEON_STORAGE_BUCKET` to the bucket name you created. Object Storage is available in `aws-us-east-2`, `aws-us-east-1`, `aws-eu-central-1` and `aws-ap-southeast-1`; a bucket's access level is fixed at creation.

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
    api/uploads/         Presigned Neon Object Storage upload + verification endpoints
  components/
    public/              Public header/footer, product card, gallery, RFQ and contact forms
    admin/               Admin shell, forms, media managers, permissions editor, settings
  lib/
    auth-user.ts         Fresh user + effective permission resolution
    authz.ts             Page/action guards
    permissions.ts       Permission catalogue and role baselines
    validations.ts       Zod schemas shared by client and server
    storage.ts           Presigning, verification and safe deletion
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

The browser requests a presigned URL from `/api/uploads/sign`, then `PUT`s the file directly to Neon Object Storage with progress reporting, and finally posts the returned key (`publicId`) to `/api/uploads/verify`. The server checks the object exists, sits under an approved prefix, and meets the size and content-type limits before it is linked. Removed images/datasheets are deleted from the bucket; a small `neon-storage-setup` script configures CORS. Objects live in the branch's bucket and are served from `<endpoint>/<bucket>/<key>`. Seed assets are site-relative paths and remain valid without object storage.

### Audit trail

Product, category, enquiry, staff, settings and authentication events are written to `ActivityLog` with actor, entity, summary, IP and user agent. Enquiry status changes also create `EnquiryStatusHistory`; assignments keep a separate assignment trail. Logging failures never block the underlying mutation.

## Deployment (Vercel + managed PostgreSQL)

1. Create a PostgreSQL database (Vercel Postgres, Neon, Supabase, RDS, etc.) and copy its pooled connection string.
2. Import the repository into Vercel and set all environment variables from `.env.example`, including `AUTH_SECRET`, `AUTH_TRUST_HOST=true`, `NEXT_PUBLIC_APP_URL` and the Neon Object Storage keys (`AWS_*` plus `NEON_STORAGE_BUCKET`).
3. In the build settings, use `npm run build`. Run migrations as a release/deploy step:
   ```bash
   npx prisma migrate deploy
   ```
4. Seed once against production:
   ```bash
   npx prisma db seed
   ```
   Then sign in as the owner and change the password immediately. Remove or rotate `SEED_OWNER_PASSWORD` afterwards.
5. Create the media bucket once with `public_read` access and run `npm run storage:setup` against production so browser uploads pass CORS. Use the production branch's endpoint and credentials; preview branches inherit the bucket and get their own storage view.

Production notes:

- Rate limiting for credentials and public forms is in-memory per instance. For multi-instance deployments, back both counters with Redis/Upstash.
- Use a pooled database URL in serverless environments and keep `connection_limit` appropriate for the provider.
- Uploaded assets live in Neon Object Storage; database backups alone will not restore media. Branch storage is copy-on-write, so files follow their branch.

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
| `npm run storage:setup` | Verify the media bucket and configure upload CORS |

## Verification checklist

The following flows are implemented and were exercised against a seeded PostgreSQL database:

- Public pages render live data: home, about, catalogue search/filter/sort/pagination, categories, product detail gallery/specs/availability, contact, quote.
- Credentials sign-in; unauthenticated `/admin` redirects to login; deactivated accounts are rejected.
- Role restrictions: Sales Staff cannot open staff/settings/product-create screens; upload signing returns 403 without asset permissions.
- Owner product creation with image, specification and variation records; drafts are hidden from the public product page.
- Enquiry status transition with status history and audit entry; staff assignment with assignment trail; internal note creation.
- Staff creation with bcrypt hash; owner-granted per-user `user:view` override becomes effective immediately; unauthorised staff creation is rejected server-side.
- Company settings persist to PostgreSQL and revalidate the public site.
- Object storage signing correctly returns 503 while credentials are absent; configure the `AWS_*` and `NEON_STORAGE_BUCKET` variables to enable real uploads.

Automated browser end-to-end tests are not included; the above was verified through the production server plus direct database assertions.

During development Next.js still compiles a route the first time it is visited. Turbopack (enabled in `npm run dev`) makes this substantially faster. For browsing without any compile overlay, run `npm run build && npm start`.

## Design reference

The visual system follows the supplied `UI_design` references: navy (`#0F2744`), safety orange public CTAs, signal blue admin actions, Chivo/Inter/Space Grotesk typography and the industrial editorial layout. Reference imagery is stored in `public/images/reference/` for the demo catalogue.
