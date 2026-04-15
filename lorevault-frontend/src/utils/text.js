export function includesLoose(haystack, needle) {
  const h = String(haystack ?? '').toLowerCase();
  const n = String(needle ?? '').trim().toLowerCase();
  if (!n) return true;
  return h.includes(n);
}
