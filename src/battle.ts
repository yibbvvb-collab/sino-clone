import { scaled, type Counts } from "./inventory";
import {
  byId,
  heroes,
  weapons,
  nightmares,
  type Element,
} from "./data/gameData";
type Stats = { pAtk: number; mAtk: number; pDef: number; mDef: number };
export const score = (s: Stats) => s.pAtk + s.mAtk + s.pDef + s.mDef;
export const auto = (ids: string[], levels: Counts = {}) =>
  [...ids]
    .sort((a, b) => score(scaled(b, levels)) - score(scaled(a, levels)))
    .slice(0, 20);
export function totals(ids: string[], hero: number, levels: Counts = {}) {
  const { pAtk, mAtk, pDef, mDef } = heroes[hero];
  const s = { pAtk, mAtk, pDef, mDef };
  for (const id of ids) {
    const w = scaled(id, levels);
    for (const k of Object.keys(s) as (keyof Stats)[]) s[k] += w[k];
  }
  return s;
}
export function draw(count: number, rng = Math.random) {
  function roll(limit = 100) {
    const x = rng() * limit;
    const pool = weapons.filter(
      (w) => w.rarity === (x < 3 ? "SS" : x < 18 ? "S" : "A"),
    );
    return pool[Math.floor(rng() * pool.length)].id;
  }
  const ids = Array.from({ length: count }, () => roll());
  if (count === 10 && ids.every((id) => byId[id].rarity === "A"))
    ids[9] = roll(18);
  return ids;
}
function deal(ids: string[]) {
  const pile = [...ids];
  for (let i = pile.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pile[i], pile[j]] = [pile[j], pile[i]];
  }
  return { pile, hand: pile.splice(0, 5) };
}
type Effect = { channel: string; value: number; end: number };
type Popup = {
  text: string;
  color: string;
  left: number;
  top: number;
  at: number;
  id: number;
};
export function start(
  deck: string[],
  hero: number,
  pets: string[],
  levels: Counts = {},
) {
  const ws = deck.map((id) => scaled(id, levels)),
    damage = ws.filter((w) => w.skillType === "damage");
  const avg = damage.length
    ? damage.reduce((v, w) => v + w.basePower, 0) / damage.length
    : 150;
  const ai =
    ws.filter((w) => w.damageType === "physical").length * 2 >= deck.length
      ? "physical"
      : "magical";
  const element: Element = (["fire", "water", "wind", "none"] as const)[
    Math.floor(Math.random() * 4)
  ];
  return {
    deck,
    hero,
    pets,
    avg,
    ai,
    element,
    levels,
    stats: totals(deck, hero, levels),
    ...deal(deck),
    hp: 1000,
    boss: 3000,
    sp: 200,
    time: 0,
    reload: 0,
    used: "",
    cast: 0,
    effects: [] as Effect[],
    popups: [] as Popup[],
    seq: 0,
    shake: 0,
    reward: 0,
  };
}
type Fight = ReturnType<typeof start>;
export function mult(a: Element, b: Element) {
  if (a === "none" || b === "none" || a === b) return 1;
  return { fire: "wind", wind: "water", water: "fire" }[a] === b ? 1.3 : 0.7;
}
export function buff(s: Fight, c: string) {
  return (
    Math.min(
      ["def", "weak"].includes(c) ? 50 : Infinity,
      Math.max(
        0,
        ...s.effects
          .filter((e) => e.channel === c && e.end > s.time)
          .map((e) => e.value),
      ),
    ) / 100
  );
}
export const labels: Record<string, string> = {
  physical: "物攻↑",
  magical: "魔攻↑",
  weak: "敵防↓",
  def: "防禦↑",
};
// Clock and durations use tenths of a second.
export function act(old: Fight, key: number | string) {
  if (old.reward) return old;
  const s = { ...old, popups: [...old.popups] };
  function pop(text: string, color: string, left: number, top = 45) {
    s.popups.push({ text, color, left, top, at: s.time, id: ++s.seq });
    if (color === "#ef4444") s.shake++;
  }
  function apply(channel: string, value: number, duration: number, name = "") {
    s.effects = s.effects.filter(
      (e) =>
        e.channel !== channel ||
        e.value !== value ||
        e.end > s.time + duration * 10,
    );
    if (!s.effects.some((e) => e.channel === channel && e.value === value))
      s.effects.push({ channel, value, end: s.time + duration * 10 });
    pop(name + " " + labels[channel] + value + "%", "#f59e0b", 50, 23);
  }
  const boost = (c: string) => (1 + buff(s, c)) * (1 + buff(s, "weak"));
  function reload() {
    s.sp -= 20;
    s.reload = 50;
  }
  if (key === "tick") {
    s.time++;
    s.popups = s.popups.filter((p) => s.time - p.at < 10);
    s.effects = s.effects.filter((e) => e.end > s.time);
    s.sp = Math.min(200, s.sp + 0.25);
    if (s.reload && !--s.reload) Object.assign(s, deal(s.deck));
    if (s.cast && !--s.cast) {
      const n = nightmares.find((n) => n.id === s.used)!;
      apply(n.channel, n.value, n.duration, n.name);
    }
    if (s.time % 50 === 0) {
      for (const top of [40, 65]) {
        const hit = Math.round(s.avg * 0.6 * boost(s.ai));
        s.boss -= hit;
        pop("−" + hit, "#fde047", 20, top);
        if (s.boss <= 0) break;
      }
    }
    if (s.boss > 0 && s.time % 60 === 0) {
      const def = s.element === "none" ? s.stats.pDef : s.stats.mDef;
      const hit = Math.round(
        150 * (1 - buff(s, "def")) * Math.max(0.5, 1 - def / 5000),
      );
      s.hp -= hit;
      pop("−" + hit, "#ef4444", 76);
    }
  } else if (key === "reload") {
    if (s.reload || s.sp < 20) return old;
    reload();
  } else if (typeof key === "string") {
    const n = nightmares.find((n) => n.id === key);
    if (!n || !s.pets.includes(key) || s.used || s.sp < n.spCost) return old;
    s.used = key;
    s.sp -= n.spCost;
    s.cast = n.cast * 10;
  } else {
    if (!s.hand[key]) return old;
    const w = scaled(s.hand[key], s.levels);
    if (!w || s.reload || s.sp < w.spCost) return old;
    s.sp -= w.spCost;
    const fav = w.type === heroes[s.hero].favoriteWeaponType ? 1.2 : 1;
    if (w.skillType === "damage") {
      const atk = w.damageType === "physical" ? s.stats.pAtk : s.stats.mAtk;
      const hit = Math.round(
        (atk * 0.2 + w.basePower) *
          mult(w.element, s.element) *
          fav *
          (1 + buff(s, w.damageType)) *
          (1 + buff(s, "weak")),
      );
      s.boss -= hit;
      pop("−" + hit, "#ef4444", 20);
    } else if (w.skillType === "heal") {
      const heal = Math.round((s.stats.mAtk * 0.15 + w.basePower) * fav);
      s.hp = Math.min(1000, s.hp + heal);
      pop("+" + heal, "#22c55e", 76);
    } else
      apply(w.skillType === "buff" ? w.damageType : "weak", w.skillValue, 20);
    s.hand = [...s.hand];
    s.pile = [...s.pile];
    s.hand[key] = s.pile.shift() ?? "";
  }
  if (s.boss <= 0 || s.hp <= 0) {
    s.boss = Math.max(0, s.boss);
    s.hp = Math.max(0, s.hp);
    s.reward = s.hp ? 50 : 10;
    s.cast = 0;
  } else if (!s.reload && !s.hand.some(Boolean) && s.sp >= 20) reload();
  return s;
}
