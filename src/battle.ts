import { heroes, weapons, beasts } from "./data/gameData";
function shuffle(ids: number[]) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function start(deck: number[], hero: number, pet: number) {
  const pool = deck.filter((i) => i >= 0),
    h = heroes[hero];
  const stats = h.stats.map((v, k) =>
    pool.reduce((n, i) => n + weapons[i].stats[k], v),
  );
  const pile = shuffle(pool);
  return {
    pool,
    h,
    stats,
    pet: beasts[pet],
    pile,
    hand: pile.splice(0, 5),
    sp: 100,
    hp: h.hp,
    boss: 18000,
    time: 0,
    cast: 0,
    used: false,
    aura: 0,
    atk: 0,
    def: 0,
    atkEnd: 0,
    defEnd: 0,
    reload: 0,
    msg: "",
    seq: 0,
  };
}
type Fight = ReturnType<typeof start>;
export function act(old: Fight, key: number | "tick" | "cast") {
  if (old.hp <= 0 || old.boss <= 0) return old;
  const s = { ...old, hand: [...old.hand], pile: [...old.pile] };
  const say = (msg: string) => {
    s.msg = msg;
    s.seq++;
  };
  const buff = (kind: string) =>
    (s.aura > s.time && s.pet.buff.includes(kind) ? s.pet.power : 0) +
    (kind === "攻"
      ? s.atkEnd > s.time
        ? s.atk
        : 0
      : s.defEnd > s.time
        ? s.def
        : 0);
  const hit = (base: number) => {
    const n = Math.round(base * (1 + buff("攻") / 100));
    s.boss = Math.max(0, s.boss - n);
    say("− " + n);
  };
  if (key === "cast") {
    if (!s.used) {
      s.used = true;
      s.cast = 8;
    }
  } else if (key === "tick") {
    s.time++;
    s.sp = Math.min(100, s.sp + 5);
    if (s.reload && !--s.reload) {
      s.pile = shuffle(s.pool);
      s.hand = s.pile.splice(0, 5);
    }
    if (s.time % 4 === 0) {
      const n = Math.round(
        620 / (1 + (s.stats[1] + s.stats[3]) / 1200) / (1 + buff("防") / 100),
      );
      s.hp = Math.max(0, s.hp - n);
      say("受擊 −" + n);
    } else if (s.time % 2 === 0) hit(190);
    if (s.cast && !--s.cast) {
      s.aura = s.time + s.pet.duration;
      say("全隊" + s.pet.buff + " ↑");
    }
  } else {
    const w = weapons[s.hand[key]];
    if (!w || s.reload || s.sp < w.cost) return old;
    s.sp -= w.cost;
    const p = Math.round(w.power * (s.h.fav === w.type ? 1.2 : 1));
    if (w.effect === "攻" || w.effect === "防") {
      if (w.effect === "攻") {
        s.atk = p;
        s.atkEnd = s.time + 12;
      } else {
        s.def = p;
        s.defEnd = s.time + 12;
      }
      say(w.effect + " ↑ " + p + "%");
    } else if (w.effect === "治") {
      const n = Math.round((s.stats[2] * p) / 150);
      s.hp = Math.min(s.h.hp, s.hp + n);
      say("+ " + n);
    } else
      hit(
        ((s.stats[w.effect === "物" ? 0 : 2] * p) / 100) *
          [1, 1.3, 0.8][s.hand[key] % 3],
      );
    s.hand[key] = s.pile.shift() ?? -1;
    if (!s.pile.length) s.reload = 5;
  }
  return s;
}
