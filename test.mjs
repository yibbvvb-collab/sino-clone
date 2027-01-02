import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({
  resolve(id, ctx, next) {
    return next(
      ["./data/gameData", "./inventory"].includes(id) ? id + ".ts" : id,
      ctx,
    );
  },
});
const { act, start, draw, auto, mult, buff, score } =
  await import("./src/battle.ts");
const { initial, byId } = await import("./src/data/gameData.ts");
const ids = initial.deckWeaponIds,
  pets = initial.equippedNightmareIds;
function tick(s, n) {
  for (let i = 0; i < n; i++) s = act(s, "tick");
  return s;
}
let s = start(ids, 0, pets);
assert.equal(s.pile.length, 7);
assert.equal(s.ai, "physical");
assert.equal(s.avg, 235);
assert.equal(mult("wind", "water"), 1.3);
assert.equal(mult("wind", "fire"), 0.7);
assert.equal(mult("none", "water"), 1);
const hit = act({ ...s, element: "wind", hand: [ids[0]] }, 0);
assert.equal(
  hit.boss,
  3000 - Math.round((s.stats.pAtk * 0.2 + 280) * 1.3 * 1.2),
);
let t = start(ids, 1, pets);
assert.equal(
  act({ ...t, hp: 1, hand: [ids[6]] }, 0).hp,
  1 + Math.round((t.stats.mAtk * 0.15 + 260) * 1.2),
);
for (const n of [5, 12, 20]) {
  const deck = Array(n).fill(ids[9]);
  let a = start(deck, 0, pets);
  assert.equal(a.avg, 150);
  assert.equal(a.ai, "magical");
  for (let j = 0; j < n; j++) {
    a = act({ ...a, sp: 20 }, a.hand.findIndex(Boolean));
    assert.equal(a.reload, 0);
  }
  assert.equal(a.sp, 0);
  a = tick(a, 80);
  assert.equal(a.reload, 50);
  assert.equal(a.sp, 0);
  a = tick(a, 50);
  assert.equal(a.sp, 12.5);
  assert.equal(a.hand.length, 5);
  assert.equal(a.pile.length, n - 5);
}
s = act(s, pets[0]);
assert.equal(s.sp, 150);
assert.equal(act(s, pets[2]), s);
s = act({ ...s, hand: [ids[8]] }, 0);
assert.equal(buff(s, "physical"), 0.2);
s = tick(act(s, "reload"), 79);
assert.equal(s.cast, 1);
assert.equal(s.boss, 3000 - 2 * Math.round(235 * 0.6 * 1.2));
assert.equal(
  s.hp,
  1000 -
    Math.round(
      150 * (1 - (s.element === "none" ? s.stats.pDef : s.stats.mDef) / 5000),
    ),
);
s = act(s, "tick");
assert.equal(buff(s, "physical"), 0.3);
assert.equal(buff(tick(s, 300), "physical"), 0);
for (const [hp, boss, reward] of [
  [1, 3000, 10],
  [1000, 1, 50],
]) {
  const end = tick(act({ ...t, hp, boss }, pets[2]), 60);
  assert.equal(end.reward, reward);
  assert.equal(end.cast, 0);
  assert.equal(act(end, "tick"), end);
}
for (const [x, r] of [
  [0, "SS"],
  [0.03, "S"],
  [0.18, "A"],
])
  assert.equal(byId[draw(1, () => x)[0]].rarity, r);
for (const [x, r] of [
  [0.16, "SS"],
  [0.17, "S"],
]) {
  let i = 0;
  const loot = draw(10, () => (++i === 21 ? x : 0.99));
  assert.equal(byId[loot[9]].rarity, r);
}
const best = auto([...ids, ...ids]);
assert.equal(best.length, 20);
assert.ok(
  best.every((id, i) => !i || score(byId[id]) <= score(byId[best[i - 1]])),
);
console.log("Battle, deck and gacha passed");
const { restore, upgrade, purchase, sell, scaled, sync } =
  await import("./src/inventory.ts");
const fresh = restore(initial),
  sword = ids[0];
assert.deepEqual(fresh.weaponStock, {});
const won = purchase(fresh, [sword]);
assert.equal(won.weaponStock[sword], 1);
const cash = sell(won, { [sword]: 1 });
assert.equal(cash.gold, 1000);
assert.equal(sell(cash, { [sword]: 1 }), cash);
const skilled = upgrade(cash, sword, 1);
assert.equal(skilled.gold, 800);
assert.equal(upgrade(skilled, sword, 1), skilled);
assert.equal(scaled(sword, skilled.weaponLevels).basePower, 280 * 1.02);
assert.equal(byId[sword].basePower, 280);
const equipped = sync({ ...won, deckWeaponIds: won.ownedWeaponIds });
assert.equal(sell(equipped, { [sword]: 1 }), equipped);
const fight = start(ids, 0, pets, skilled.weaponLevels);
assert.equal(
  act({ ...fight, element: "none", hand: [sword] }, 0).boss,
  3000 - Math.round((fight.stats.pAtk * 0.2 + 280 * 1.02) * 1.2),
);
assert.equal(auto([...ids, ...ids], { [ids[3]]: 50 })[0], ids[3]);
const capped = { ...fresh, gold: 50000, weaponLevels: { [sword]: 50 } };
assert.equal(upgrade(capped, sword, 50), capped);
assert.equal(upgrade(fresh, sword, 1), fresh);
const staff = ids[6],
  cleric = start(ids, 1, pets, { [staff]: 50 });
assert.equal(
  act({ ...cleric, hp: 1, hand: [staff] }, 0).hp,
  1 + Math.round((cleric.stats.mAtk * 0.15 + 260 * 1.98) * 1.2),
);
const oldBag = restore({
  ...initial,
  ownedWeaponIds: ids.concat(ids[0], ids[1], ids[3]),
});
assert.equal(
  sell(oldBag, { [ids[0]]: 1, [ids[1]]: 1, [ids[3]]: 1 }).gold,
  1400,
);
assert.equal(sell(oldBag, { [ids[0]]: 2 }), oldBag);
console.log("Inventory and weapon scaling passed");
const { mapPool, outcomes, acquire, active } = await import("./src/jobs.ts");
assert.equal(
  active(fresh),
  initial.hero === 0 ? "Breaker 劍士" : "Cleric 牧師",
);
assert.deepEqual(fresh.unlockedJobs, {});
const drops = [sword, ids[2], ids[3], staff];
assert.equal(mapPool(drops, "B"), drops);
assert.deepEqual(
  mapPool(drops, "A", () => 0.7),
  [staff, ids[2], ids[3], staff],
);
assert.deepEqual(acquire(fresh, [staff], "B").unlockedJobs, {});
const unlocked = acquire(fresh, [sword], "A");
assert.equal(unlocked.unlockedJobs.executioner, true);
assert.equal(
  active({ ...unlocked, activeJobByCharacter: { 0: "executioner" } }),
  "處刑者",
);
assert.equal(outcomes([sword, sword], "A", {}).newJobs.length, 1);
assert.equal(outcomes([sword], "A", unlocked.unlockedJobs).newJobs.length, 0);
assert.equal(acquire(unlocked, [sword], "A").weaponStock[sword], 2);
assert.equal(
  acquire({ ...fresh, gems: 0 }, [staff], "A").unlockedJobs.apostate,
  undefined,
);
console.log("Job pool checks passed");
