import type { BagLine } from "../api/shopByBagApi";
import { isBagLine } from "../api/shopByBagApi";

function getStorageKey(userId: string | null): string {
  return userId === null
    ? "kartly.bag.guest"
    : `kartly.bag.user.${encodeURIComponent(userId)}`;
}

export function readBagLines(userId: string | null): BagLine[] {
  const serialized = window.localStorage.getItem(getStorageKey(userId));
  if (serialized === null) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new Error("Saved bag data is invalid JSON.");
  }

  if (!Array.isArray(parsed) || !parsed.every(isBagLine)) {
    throw new Error("Saved bag data does not match the bag format.");
  }

  return parsed;
}

export function writeBagLines(
  userId: string | null,
  lines: BagLine[],
): void {
  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(lines));
}
