export const heroes = [
  {
    name: "芮恩",
    job: "Breaker 劍士",
    file: "char_rune",
    fav: "刀劍",
    hp: 1800,
    stats: [210, 130, 100, 90],
    quote: "灰燼落盡以前，我會記得你的名字。",
  },
  {
    name: "彌菈",
    job: "Cleric 牧師",
    file: "char_mira",
    fav: "法杖",
    hp: 1950,
    stats: [100, 110, 200, 135],
    quote: "鐘聲停了，亡者才聽得見祈禱。",
  },
];
export const beasts = [
  { name: "焰鴉", file: "raven", buff: "攻", power: 50, duration: 16 },
  { name: "霜狼", file: "wolf", buff: "防", power: 60, duration: 20 },
  { name: "森靈", file: "spirit", buff: "攻防", power: 30, duration: 22 },
];
export const weapons = [
  "燼斬",
  "潮禱",
  "荊棘",
  "炎錘",
  "凍矢",
  "風歌",
  "血契",
  "冰刃",
  "翠癒",
  "烈弦",
  "霜壁",
  "嵐擊",
].map((name, i) => ({
  name,
  file: "weapon_" + String(i + 1).padStart(2, "0"),
  element: "火水風"[i % 3],
  type: "刀劍 法杖 魔書 重錘 弓箭 樂器 魔書 刀劍 法杖 弓箭 樂器 重錘".split(
    " ",
  )[i],
  effect: "物治魔物魔攻防物治魔防物"[i],
  cost: 10 + (i % 5) * 2,
  power: [125, 110, 140, 150, 165, 35, 40, 135, 130, 165, 35, 130][i],
  stats: [25 + i * 2, 16 + (i % 4), 46 - i * 2, 14 + (i % 6)],
}));
