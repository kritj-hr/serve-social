export function parseDateOnly(input: string) {
  // Accepts "YYYY-MM-DD" or full ISO; normalizes to UTC midnight for "date-only" semantics.
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return new Date(`${input}T00:00:00.000Z`);
  }
  return new Date(input);
}

export function toDateOnlyString(d: Date) {
  return d.toISOString().slice(0, 10);
}

