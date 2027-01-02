const rawBase = import.meta.env.BASE_URL || "/";
const BASE = rawBase.endsWith("/") ? rawBase : rawBase + "/";

function normalizeId(id: string) {
  return id
    .replace(/^char_/i, "")
    .replace(/^chibi_/i, "")
    .toLowerCase();
}

export function characterIdFromPath(path: string) {
  return normalizeId(
    path.slice(path.lastIndexOf("/") + 1).replace(/\.[^.]+$/, ""),
  );
}

export function getPortraitCandidates(id: string): string[] {
  const n = normalizeId(id);
  return [
    `${BASE}assets/characters/char_${n}.png`,
    `${BASE}assets/characters/char_${n}.jpg`,
  ];
}

export function getChibiCandidates(id: string): string[] {
  const n = normalizeId(id);
  return [
    `${BASE}assets/chibi/chibi_${n}.png`,
    `${BASE}assets/chibi/chibi_${n}.jpg`,
    ...getPortraitCandidates(id),
  ];
}
