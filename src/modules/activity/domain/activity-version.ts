export function readActivityVersion(detail: Record<string, unknown> | null): {
  fromVersion: number | null;
  toVersion: number | null;
} {
  if (!detail) {
    return { fromVersion: null, toVersion: null };
  }

  const fromVersion =
    typeof detail.fromVersion === "number" ? detail.fromVersion : null;
  const toVersion =
    typeof detail.toVersion === "number"
      ? detail.toVersion
      : typeof detail.version === "number"
        ? detail.version
        : null;

  return { fromVersion, toVersion };
}

export function formatActivityVersionBadge(
  detail: Record<string, unknown> | null,
): string | null {
  const { fromVersion, toVersion } = readActivityVersion(detail);
  if (fromVersion !== null && toVersion !== null && fromVersion !== toVersion) {
    return `v${fromVersion} → v${toVersion}`;
  }
  if (toVersion !== null) {
    return `v${toVersion}`;
  }
  return null;
}
