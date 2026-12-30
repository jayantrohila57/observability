import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse } from "dotenv";
import { createLocalEnv } from "./setup-local-env.mjs";

const first = mkdtempSync(join(tmpdir(), "observability-env-test-"));
const second = mkdtempSync(join(tmpdir(), "observability-env-test-"));
try {
  const filename = createLocalEnv(first);
  assert.equal(filename, join(first, ".env.local"));
  assert.equal(statSync(filename).mode & 0o777, 0o600);
  const original = readFileSync(filename, "utf8");
  const env = parse(original);
  assert.match(env.OBSERVABILITY_POSTGRES_PASSWORD, /^[0-9a-f]{64}$/u);
  assert.match(env.GRAFANA_ADMIN_PASSWORD, /^[0-9a-f]{64}$/u);
  assert.notEqual(
    env.OBSERVABILITY_POSTGRES_PASSWORD,
    env.GRAFANA_ADMIN_PASSWORD,
  );
  const url = new URL(env.DATABASE_URL);
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.port, "5432");
  assert.equal(url.password, env.OBSERVABILITY_POSTGRES_PASSWORD);
  assert.throws(() => createLocalEnv(first), { code: "EEXIST" });
  assert.equal(readFileSync(filename, "utf8"), original);
  const other = parse(readFileSync(createLocalEnv(second), "utf8"));
  assert.notEqual(
    other.OBSERVABILITY_POSTGRES_PASSWORD,
    env.OBSERVABILITY_POSTGRES_PASSWORD,
  );
  assert.notEqual(other.GRAFANA_ADMIN_PASSWORD, env.GRAFANA_ADMIN_PASSWORD);
  console.log(
    "Local environment setup checks passed: unique secrets, 0600, matching URL, no overwrite.",
  );
} finally {
  rmSync(first, { recursive: true, force: true });
  rmSync(second, { recursive: true, force: true });
}
