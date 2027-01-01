import assert from "node:assert/strict";
import { registerHooks } from "node:module";
registerHooks({
  resolve(id, ctx, next) {
    return next(id === "./data/gameData" ? id + ".ts" : id, ctx);
  },
});
const { act, start } = await import("./src/battle.ts");
let s = start(
  Array.from({ length: 20 }, (_, i) => i % 12),
  0,
  0,
);
assert.equal(s.pile.length, 15);
for (let i = 0; i < 15; i++) s = act({ ...s, sp: 100 }, 0);
assert.equal(s.reload, 5);
assert.equal(act(s, 1), s);
s = act({ ...s, sp: 0 }, "cast");
for (let i = 1; i <= 8; i++) {
  s = act(s, "tick");
  assert.equal(s.sp, i * 5);
  assert.equal(s.cast, 8 - i);
  if (i === 5) assert.equal(s.pile.length, 15);
}
assert.ok(s.aura > s.time && s.hp < s.h.hp);
assert.equal(act(s, "cast").cast, 0);
s = start(Array(20).fill(0), 0, 1);
assert.equal(act(s, 0).boss, 18000 - Math.round(s.stats[0] * 1.5));
console.log("Battle checks passed");
