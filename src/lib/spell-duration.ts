/** Convert supported Hungarian spell durations to seconds for manual encounter tracking. */
export function spellDurationSeconds(duration?: string): number | undefined {
  if (!duration) return undefined;
  const match = duration.match(/(\d+)\s*(másodperc|mp|perc|óra|nap)/i);
  if (!match) return undefined;
  const amount = Number(match[1]);
  if (!Number.isSafeInteger(amount) || amount <= 0) return undefined;
  const unit = match[2]!.toLocaleLowerCase("hu-HU");
  const multiplier = unit === "másodperc" || unit === "mp" ? 1
    : unit === "perc" ? 60
    : unit === "óra" ? 3600
    : 86400;
  return Math.min(86400, amount * multiplier);
}

export function remainingSpellDurationLabel(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  if (safe <= 60) return `${Math.ceil(safe / 6)} kör van hátra`;
  return `${Math.ceil(safe / 60)} perc van hátra`;
}

export function advanceSpellDuration(seconds: number, elapsedSeconds: number): number {
  return Math.max(0, Math.floor(seconds) - Math.max(0, Math.floor(elapsedSeconds)));
}
