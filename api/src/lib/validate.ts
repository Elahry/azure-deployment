export function requireString(v: unknown, name: string) {
  if (typeof v !== "string" || v.trim() === "") throw new Error(`Missing/invalid ${name}`);
  return v.trim();
}

export function requireStringArray(v: unknown, name: string) {
  if (!Array.isArray(v) || v.some(x => typeof x !== "string")) throw new Error(`Missing/invalid ${name}`);
  return v.map(s => String(s).trim()).filter(Boolean);
}

export function requireStars(v: unknown) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 1 || n > 5) throw new Error("stars must be 1..5");
  return Math.floor(n);
}
