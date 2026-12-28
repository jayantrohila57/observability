# Observability

Private proof of concept for application observability built with Next.js, Drizzle, OpenTelemetry and Docker Compose.

## Development

- `pnpm install`
- `pnpm dev` — development server
- `pnpm infra-up` — local Compose infrastructure
- `pnpm test` and `pnpm lint` — test and lint commands


## Project completion

**MVP: 50% (2/4)** · **Overall: 25% (2/8)** — milestone-based estimate, 2026-12-28.

Repository evidence: Next.js and Drizzle application foundations, OpenTelemetry/oRPC instrumentation dependencies, and Compose infrastructure/scripts. MVP counts the application foundation and telemetry infrastructure as present; runtime trace/data verification and a functional dashboard are not independently established. Broader remaining milestones include logs/metrics, correlation views, alerting, operational/security validation, and documented release readiness.

Milestones are equally weighted; this is an evidence-based scope snapshot, not a time estimate or certification of untested functionality.
