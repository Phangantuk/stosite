# Hammock Discovery Portal

Production-focused Next.js App Router project for discovering and comparing hammocks with:
- DB-backed catalog and product pages
- live finder engine (typed questionnaire + deterministic scoring)
- tracked outbound redirect layer (`/go/*`)
- taxonomy and brand pages
- SEO foundation (metadata, canonicals, sitemap, structured data)

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Prisma + PostgreSQL (`@prisma/client`, `@prisma/adapter-pg`)
- Vitest (focused unit tests)

## Local development

1. Install dependencies:

```bash
npm install
```

2. Copy env template and set values:

```bash
cp .env.example .env
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Run dev server:

```bash
npm run dev
```

## Environment variables

Required:

- `DATABASE_URL`
  - PostgreSQL connection string for Prisma/runtime DB access.
  - Used by product/catalog/brand/taxonomy/finder/outbound/sitemap DB-backed loaders.
- `NEXT_PUBLIC_SITE_URL`
  - Canonical site URL used by metadata + sitemap absolute URLs.
  - Example: `https://your-domain.com`

Notes:

- If `DATABASE_URL` is missing, many DB-backed routes fall back safely (empty/not found behavior), but production functionality is incomplete.
- If `NEXT_PUBLIC_SITE_URL` is missing, SEO helpers fall back to `https://example.com`.

## Prisma workflow

Generate client:

```bash
npm run prisma:generate
```

Run local migrations:

```bash
npm run prisma:migrate:dev
```

Apply migrations in deployment/CI:

```bash
npm run prisma:migrate:deploy
```

## CSV import

Import product CSV data:

```bash
npm run import:products -- --file ./examples/products.sample.csv
```

If your script usage differs, run:

```bash
npm run import:products -- --help
```

## Scripts

- `npm run dev` - start local development
- `npm run build` - production build
- `npm run start` - run production server
- `npm run typecheck` - TypeScript checks
- `npm run test` - run all focused test suites
- `npm run test:finder` - finder tests
- `npm run test:outbound` - outbound tests
- `npm run test:taxonomy` - taxonomy tests
- `npm run test:seo` - SEO tests
- `npm run prisma:generate` - generate Prisma client
- `npm run prisma:migrate:dev` - create/apply local migrations
- `npm run prisma:migrate:deploy` - apply migrations in prod/CI
- `npm run import:products` - CSV import entry point

## Deployment (GitHub + Vercel)

Recommended:

1. Push repository to GitHub.
2. Import repository into Vercel.
3. Set project environment variables in Vercel:
   - `DATABASE_URL`
   - `NEXT_PUBLIC_SITE_URL`
4. Build command: `npm run build` (default is fine)
5. Ensure Prisma client generation is available at install/build time (`postinstall` runs `prisma generate` in this project).

### Post-deploy checks

Verify:
- `/`
- `/finder`
- `/catalog`
- `/sitemap.xml`

DB-backed pages (`/products/*`, `/brands/*`, taxonomy pages, finder DB ranking, outbound logging) require valid production DB data and `DATABASE_URL`.
