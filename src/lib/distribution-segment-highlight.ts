/** Active table/stats filter for distribution bar emphasis (null = no filter). */
export type DistributionActiveFilter<T extends string> =
  | null
  | T
  | readonly T[];

export function distributionSegmentDimmed<T extends string>(
  active: DistributionActiveFilter<T> | undefined,
  value: T,
): boolean {
  if (active === null || active === undefined) {
    return false;
  }
  if (typeof active === "string") {
    return active !== value;
  }
  return !active.includes(value);
}
