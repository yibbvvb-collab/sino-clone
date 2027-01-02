import { byId, heroes } from "./data/gameData";
import { purchase, type Account } from "./inventory";
export const jobs = [
  {
    hero: 0,
    id: "executioner",
    title: "處刑者",
    weapon: "weapon_01",
    weight: 1,
  },
  { hero: 1, id: "apostate", title: "破戒僧", weapon: "weapon_07", weight: 1 },
];
export type Pool = "A" | "B";
export function active(u: Account, hero = u.hero) {
  const job = jobs[hero];
  return u.activeJobByCharacter[hero] === job.id && u.unlockedJobs[job.id]
    ? job.title
    : heroes[hero].job;
}
export function mapPool(ids: string[], pool: Pool, rng = Math.random) {
  if (pool === "B") return ids;
  return ids.map((id) => {
    if (byId[id].rarity !== "SS") return id;
    let roll = rng() * jobs.reduce((a, j) => a + j.weight, 0);
    return jobs.find((j) => (roll -= j.weight) < 0)!.weapon;
  });
}
export function outcomes(
  ids: string[],
  pool: Pool,
  unlocked: Account["unlockedJobs"],
) {
  const flags = { ...unlocked },
    newJobs: string[] = [],
    copies: string[] = [];
  for (const id of ids) {
    const j = jobs.find((j) => j.weapon === id);
    if (!j) continue;
    if (pool === "A" && !flags[j.id]) {
      flags[j.id] = true;
      newJobs.push(j.title);
    } else copies.push(byId[id].name);
  }
  return { flags, newJobs, copies };
}
export function acquire(u: Account, ids: string[], pool: Pool) {
  const paid = purchase(u, ids);
  if (paid === u || pool === "B") return paid;
  return { ...paid, unlockedJobs: outcomes(ids, pool, u.unlockedJobs).flags };
}
