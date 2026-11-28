# DoctorHub BD

DoctorHub is a Next.js practice-management application for doctors in Bangladesh. This repository currently implements the initial doctor account and patient-record workflow. It is not yet a production-ready medical records service: payment verification, admin workflows, prescription generation, private file storage, backups, and compliance review remain to be implemented before commercial use.

## Implemented

- Doctor account registration and email/password sign-in using Node.js `scrypt`.
- Opaque, random, server-side sessions stored as HMAC digests; cookies are HTTP-only and same-site.
- Doctor-scoped patient list, search, pagination, patient details, and generated patient IDs.
- Chronological, append-only medical visit records with common vital signs and follow-up dates.
- Atomic wallet deductions and ledger entries for chargeable patient registrations and visit records. The first 20 lifetime patient records are free; registration after that costs 1 point and each additional visit record costs 0.5 points.
- A normalized PostgreSQL/Prisma schema for the planned practice-management, billing, subscriptions, and support domains.
- A starter settings seed that contains no doctor, patient, or other personal data.

The app does not yet support point purchases or credit approval, so doctors need an administrator-provisioned wallet balance to continue chargeable operations after the free allowance. Do not treat the current schema alone as an implementation of the admin, payment, subscription, report, or backup requirements.

`npm audit` still reports three high-severity advisories in the Prisma 6 CLI/config dependency chain (`prisma`, `@prisma/config`, and `deepmerge-ts`). The available automatic fix is a Prisma 7 major upgrade, which changes Prisma client configuration and has not been applied here. Resolve and re-audit this toolchain before production deployment.

## Requirements

- Node.js 20.9 or later
- PostgreSQL 15 or later

## Local setup

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Create a local environment file from the example:

   ```powershell
   Copy-Item .env.example .env
   ```

   Set `DATABASE_URL` to a PostgreSQL database you control. Generate a unique session secret, for example:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

   Place the generated value in `SESSION_SECRET`. Keep `.env` private and out of version control.

3. Generate the Prisma client and apply the development migration:

   ```powershell
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

4. Start the development server:

   ```powershell
   npm run dev
   ```

   Open `http://localhost:3000`.

## Useful commands

```powershell
npm run typecheck
npm run lint
npm run build
npm run db:generate
npm run db:migrate
npm run db:deploy
npm run db:seed
```

`db:migrate` is for local development. Use reviewed migrations and `db:deploy` for deployment. Back up the database before applying production migrations.

## Deployment and privacy checklist

- Provision PostgreSQL with encrypted connections and encrypted storage; set a strong, unique `SESSION_SECRET` through the deployment platform's secret manager.
- Terminate TLS at a trusted proxy and restrict database/network access to the application.
- Apply migrations before serving traffic. Configure a real admin bootstrap and role-management process before relying on verification or payment workflows.
- Set up tested, encrypted, off-site database backups with a documented recovery process.
- Use private object storage with malware scanning and signed access for any future clinical uploads; do not expose patient documents through public URLs.
- Add rate limiting, account-recovery email delivery, admin audit workflows, payment-provider verification, billing/subscription enforcement, and observability before commercial use.
- Complete a legal, security, and medical-confidentiality review for applicable Bangladesh requirements before entering real patient data.
- Use only synthetic records in development and testing.

This software does not provide diagnostic or treatment recommendations.
