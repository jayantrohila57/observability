import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Generates a new local credential file exclusively; never overwrites existing data. */
export function createLocalEnv(directory) {
  const postgres = randomBytes(32).toString("hex");
  const grafana = randomBytes(32).toString("hex");
  const file = resolve(directory, ".env.local");
  const content = [
    "# Local-only generated credentials. Do not commit or reuse.",
    `OBSERVABILITY_POSTGRES_PASSWORD=${postgres}`,
    `GRAFANA_ADMIN_PASSWORD=${grafana}`,
    `DATABASE_URL=postgresql://postgres:${postgres}@127.0.0.1:5432/app`,
    "",
  ].join("\n");
  writeFileSync(file, content, { flag: "wx", mode: 0o600 });
  return file;
}

const invokedDirectly =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  try {
    createLocalEnv(fileURLToPath(new URL("../", import.meta.url)));
    console.log("Created private .env.local. You can now run pnpm infra-up.");
  } catch (error) {
    if (error?.code === "EEXIST") {
      console.error(
        ".env.local already exists. It was left unchanged; check that the required local variables are present.",
      );
    } else {
      console.error(
        "Unable to create .env.local. Check directory permissions.",
      );
    }
    process.exitCode = 1;
  }
}
