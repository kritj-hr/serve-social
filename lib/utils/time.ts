export function hhmmToMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map((x) => Number(x));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return NaN;
  return h * 60 + m;
}

export function minutesToHHMM(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hh = String(h).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function overlaps(aStart: number, aDur: number, bStart: number, bDur: number) {
  const aEnd = aStart + aDur;
  const bEnd = bStart + bDur;
  // Check if intervals overlap: [aStart, aEnd) and [bStart, bEnd)
  return aStart < bEnd && bStart < aEnd;
}

