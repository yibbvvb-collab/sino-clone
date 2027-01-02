import {
  Sword,
  Hammer,
  ArrowUpRight,
  BowArrow,
  CircleDot,
  Wand,
  Music,
  BookOpen,
  Bird,
  Moon,
  Leaf,
} from "lucide-react";
import { byId, types, elements, nightmares } from "./data/gameData";
import { Art } from "./art";
export function bar(n: number, max: number, color = "#cb3953") {
  return (
    <div className="bar">
      <div style={{ width: (n / max) * 100 + "%", background: color }} />
    </div>
  );
}
export function card(
  id: string,
  click: () => void,
  detail = false,
  disabled = false,
  count = "",
) {
  const w = byId[id];
  if (!w)
    return (
      <button className="card" onClick={click} disabled={disabled}>
        {disabled ? "—" : "＋"}
      </button>
    );
  const Icon = {
    sword: Sword,
    hammer: Hammer,
    spear: ArrowUpRight,
    bow: BowArrow,
    orb: CircleDot,
    staff: Wand,
    instrument: Music,
    book: BookOpen,
  }[w.type];
  return (
    <button
      aria-label={w.name + " " + types[w.type] + " SP " + w.spCost}
      data-grade={w.rarity}
      className={"card " + w.element}
      disabled={disabled}
      onClick={click}
    >
      <small>
        {detail ? elements[w.element] : w.rarity + " · " + elements[w.element]}
      </small>
      <Art path={w.imageUrl}>
        <Icon />
      </Art>
      {detail ? null : w.name}
      {detail && (
        <small>
          {w.spCost} {w.rarity}
        </small>
      )}
      {count && <em>{count}</em>}
    </button>
  );
}
export function petIcon(i: number) {
  const Icon = [Bird, Moon, Leaf][i];
  return (
    <Art path={nightmares[i].imageUrl}>
      <Icon />
    </Art>
  );
}
