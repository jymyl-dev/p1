import type { DayType } from "@/lib/db/schema";
import type { DayTypeMultiplier } from "./types";

/** Build a Map from DayType → multipliers for O(1) lookup */
export function buildMultiplierMap(
  multipliers: DayTypeMultiplier[],
): Map<DayType, DayTypeMultiplier> {
  const map = new Map<DayType, DayTypeMultiplier>();
  for (const m of multipliers) {
    map.set(m.dayType, m);
  }
  return map;
}

/** Lookup a multiplier; throws if day type not found */
export function getMultiplier(
  map: Map<DayType, DayTypeMultiplier>,
  dayType: DayType,
): DayTypeMultiplier {
  const m = map.get(dayType);
  if (!m) {
    throw new Error(`No multiplier configured for day type: ${dayType}`);
  }
  return m;
}
