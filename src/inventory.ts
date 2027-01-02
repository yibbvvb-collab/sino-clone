import { byId, initial, weapons } from "./data/gameData";
export type Counts = Record<string, number>;
export const victoryGold = 300;
export const levelOf = (levels: Counts, id: string) =>
  Math.min(50, Math.max(1, Math.trunc(levels[id] || 1)));
export function scaled(id: string, levels: Counts) {
  const w = byId[id],
    factor = 1 + (levelOf(levels, id) - 1) * 0.02;
  return {
    ...w,
    pAtk: w.pAtk * factor,
    mAtk: w.mAtk * factor,
    pDef: w.pDef * factor,
    mDef: w.mDef * factor,
    basePower: w.basePower * factor,
  };
}
export const fmt = (v: number) => Number(v.toFixed(2));
export const price = (id: string) =>
  ({ A: 100, S: 300, SS: 1000 })[byId[id].rarity];
export const proceeds = (items: Counts) =>
  Object.entries(items).reduce((n, [id, k]) => n + k * price(id), 0);
export const defaults = {
  ...initial,
  unlockedJobs: {} as Record<string, boolean>,
  activeJobByCharacter: { 0: "base", 1: "base" } as Record<string, string>,
  rank: 1,
  exp: 0,
  ap: 100,
  gold: 0,
  cleared: [] as string[],
  day: "",
  runs: 0,
  weaponStock: {} as Counts,
  weaponLevels: Object.fromEntries(weapons.map((w) => [w.id, 1])) as Counts,
};
export type Account = typeof defaults;
// Reconcile the free copies on every change of ownership or equipment.
export function sync(u: Account) {
  const weaponStock: Counts = {};
  for (const id of u.ownedWeaponIds)
    weaponStock[id] = (weaponStock[id] ?? 0) + 1;
  for (const id of u.deckWeaponIds) {
    if (weaponStock[id] > 1) weaponStock[id]--;
    else delete weaponStock[id];
  }
  return { ...u, weaponStock };
}
export function restore(saved: Partial<Account> | null) {
  return sync({
    ...defaults,
    ...saved,
    unlockedJobs: { ...saved?.unlockedJobs },
    activeJobByCharacter: {
      ...defaults.activeJobByCharacter,
      ...saved?.activeJobByCharacter,
    },
    weaponLevels: { ...defaults.weaponLevels, ...saved?.weaponLevels },
  });
}
export function purchase(u: Account, ids: string[]) {
  const cost = ids.length * 30;
  if (u.gems < cost || ![1, 10].includes(ids.length)) return u;
  return sync({
    ...u,
    gems: u.gems - cost,
    ownedWeaponIds: [...u.ownedWeaponIds, ...ids],
  });
}
export function upgrade(u: Account, id: string, expected: number) {
  const lv = levelOf(u.weaponLevels, id);
  if (
    lv !== expected ||
    lv >= 50 ||
    u.gold < 200 * lv ||
    !u.ownedWeaponIds.includes(id)
  )
    return u;
  return {
    ...u,
    gold: u.gold - 200 * lv,
    weaponLevels: { ...u.weaponLevels, [id]: lv + 1 },
  };
}
export function sell(u: Account, items: Counts) {
  const free = sync(u).weaponStock;
  const remaining = [...u.ownedWeaponIds];
  for (const [id, n] of Object.entries(items)) {
    if (
      !byId[id] ||
      !Number.isSafeInteger(n) ||
      n < 1 ||
      n > (free[id] ?? 0) ||
      n > (u.weaponStock[id] ?? 0)
    )
      return u;
    for (let k = 0; k < n; k++) remaining.splice(remaining.indexOf(id), 1);
  }
  return sync({
    ...u,
    ownedWeaponIds: remaining,
    gold: u.gold + proceeds(items),
  });
}
