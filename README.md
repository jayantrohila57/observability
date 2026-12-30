# Observability

Local proof of concept for application observability built with Next.js, Drizzle, OpenTelemetry and Docker Compose.

## Development

- `pnpm install`
- `pnpm dev` — development server
- `pnpm infra:setup` — generate a private, ignored `.env.local` with unique local PostgreSQL and Grafana passwords (does not overwrite an existing file)
- `pnpm infra-up` — local Compose infrastructure (uses the generated `.env.local`)
- `pnpm test` and `pnpm lint` — test and lint commands

### Local-only credentials and security

Run `pnpm infra:setup` once before starting Compose. It generates independent cryptographically random hex passwords for PostgreSQL and Grafana, and the matching host-side `DATABASE_URL`; they are stored in a private `.env.local`, never printed or committed. Keep this file out of Git and never share it. Compose requires both passwords explicitly and uses the same PostgreSQL credential for the app and exporter. The published service ports are restricted to loopback. Do not use this local demonstration stack as a public or production installation; the monitoring agents require privileged host access, including access to the Docker socket.

For an existing PostgreSQL or Grafana data volume, changing an environment variable does not automatically rotate the database's stored credential. Preserve the volume and follow the provider's supported credential rotation process, or supply the existing local credentials securely. Never delete volumes merely to change a password.

`pnpm test:local-env` checks the setup generator in a temporary directory without starting services or printing secrets.



## Project completion

**MVP: 50% (2/4)** · **Overall: 25% (2/8)** — milestone-based estimate, 2026-12-28.

Repository evidence: Next.js and Drizzle application foundations, OpenTelemetry/oRPC instrumentation dependencies, and Compose infrastructure/scripts. MVP counts the application foundation and telemetry infrastructure as present; runtime trace/data verification and a functional dashboard are not independently established. Broader remaining milestones include logs/metrics, correlation views, alerting, operational/security validation, and documented release readiness.

Milestones are equally weighted; this is an evidence-based scope snapshot, not a time estimate or certification of untested functionality.
