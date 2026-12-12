const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-07" -> "Jul 2026"; "2024" -> "2024". */
export function formatYearMonth(value: string): string {
  const [y, m] = value.split("-");
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
}

/** "Jul 2026 – Present" */
export function formatRange(start: string, end?: string): string {
  return `${formatYearMonth(start)} – ${end ? formatYearMonth(end) : "Present"}`;
}

/** Sort key for YYYY or YYYY-MM strings. */
export function ymKey(value: string): string {
  return value.length === 4 ? `${value}-00` : value;
}

/** Date -> "Mon YYYY" in UTC. */
export function monthYear(d: Date): string {
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
