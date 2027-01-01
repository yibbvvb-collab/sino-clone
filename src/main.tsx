import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Castle,
  Layers,
  Swords,
  Gem,
  Sword,
  Wand,
  BookOpen,
  Hammer,
  BowArrow,
  Music,
  Skull,
  Bird,
  Moon,
  Leaf,
  Shield,
  ChevronRight,
} from "lucide-react";
import { heroes, beasts, weapons } from "./data/gameData";
import { start, act } from "./battle";
import { Art, Portrait } from "./art";
import "./style.css";

const initial = Array.from({ length: 20 }, (_, i) => i % 12);
const owned = weapons.map((_, i) => (i < 8 ? 2 : 1));
function useSave<T>(key: string, value: T) {
  const state = useState<T>(
    () => JSON.parse(localStorage.getItem(key) ?? "null") ?? value,
  );
  useEffect(
    () => localStorage.setItem(key, JSON.stringify(state[0])),
    [state[0]],
  );
  return state;
}
function card(
  i: number,
  click: () => void,
  detail = false,
  disabled = false,
  count?: number,
) {
  const w = weapons[i];
  if (!w)
    return (
      <button className="card" onClick={click} disabled={disabled}>
        ＋
      </button>
    );
  const Icon = [
    Sword,
    Wand,
    BookOpen,
    Hammer,
    BowArrow,
    Music,
    BookOpen,
    Sword,
    Wand,
    BowArrow,
    Music,
    Hammer,
  ][i];
  return (
    <button className={"card e" + (i % 3)} onClick={click} disabled={disabled}>
      {detail && (
        <small>
          {w.type} · {w.effect}
        </small>
      )}
      <Art path={"weapons/" + w.file}>
        <Icon />
      </Art>
      {w.name}
      {count !== undefined && " ×" + count}
      {detail && <small>SP {w.cost}</small>}
    </button>
  );
}
function bar(n: number, max: number, color = "#cb3953") {
  return (
    <div className="bar">
      <div style={{ width: (n / max) * 100 + "%", background: color }} />
    </div>
  );
}
function App() {
  const [page, go] = useState(0),
    [hero, H] = useSave("hero", 0),
    [pet, P] = useSave("pet", 0),
    [deck, D] = useSave("deck", initial),
    [bag, B] = useSave("bag", owned),
    [gems, G] = useSave("gems", 3000);
  const [slot, S] = useState(-1),
    [loot, L] = useState<number[]>([]);
  const fresh = () => start(deck, hero, pet);
  const [f, F] = useState(fresh);
  const end = !f.hp || !f.boss;
  useEffect(() => {
    if (page !== 2 || end) return;
    const id = setInterval(() => F((x) => act(x, "tick")), 1000);
    return () => clearInterval(id);
  }, [page, end]);
  function open(i: number) {
    if (i === 2 && page !== 2) F(fresh());
    go(i);
    S(-1);
    L([]);
  }
  function draw(n: number) {
    if (gems < n * 30) return;
    const a = [...bag],
      items = Array.from({ length: n }, () => Math.floor(Math.random() * 12));
    items.forEach((i) => a[i]++);
    B(a);
    G(gems - n * 30);
    L(items);
  }
  function equip(id: number) {
    D(deck.map((v, k) => (k === slot ? id : v)));
    S(-1);
  }
  const h = heroes[hero],
    p = beasts[pet],
    stats = page === 1 ? fresh().stats : f.stats;
  const portrait = (
    <Art path={"characters/" + h.file}>
      <Portrait priest={!!hero} />
    </Art>
  );
  function beast(i: number) {
    const Icon = [Bird, Moon, Leaf][i];
    return (
      <Art path={"nightmares/" + beasts[i].file}>
        <Icon />
      </Art>
    );
  }
  return (
    <main>
      <div className="forest">
        {Array.from({ length: 30 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 110) - 12 + "%",
              height: 25 + ((i * 23) % 65) + "%",
              opacity: 0.25 + (i % 4) * 0.18,
            }}
          />
        ))}
      </div>
      <header className="flex items-center justify-between">
        <b>Lv. 01</b>
        <div>AP　80 / 80{bar(80, 80, "#68cbbd")}</div>
        <span className="flex gap-2">
          <Gem size={19} color="#89dfff" />
          {gems.toLocaleString()}
        </span>
      </header>
      {page === 0 && (
        <section className="home">
          <small>✧　A S H E N　V O W　✧</small>
          <h1>灰燼聖約</h1>
          <div className="portrait">{portrait}</div>
          <article>
            <button onClick={() => H(1 - hero)}>
              ‹　 {h.name}　·　{h.job}　 ›
            </button>
            <p>「{h.quote}」</p>
          </article>
          <button className="red" onClick={() => open(2)}>
            踏入霧林 <ChevronRight />
          </button>
        </section>
      )}
      {page === 1 && (
        <section>
          <h2>裝備編組</h2>
          <button onClick={() => H(1 - hero)}>
            {h.name} · {h.job}　{h.fav} +20%　›
          </button>
          <b>綜合值　{stats.reduce((a, b) => a + b)}</b>
          <div className="flex justify-around">
            {stats.map((v, i) => (
              <small key={i}>
                {["物攻", "物防", "魔攻", "魔防"][i]} {v}
              </small>
            ))}
          </div>
          <small>
            首格主武器　◇　副武器 {deck.filter((v) => v >= 0).length - 1} / 19
          </small>
          <div className="grid grid-cols-5 gap-1 flex-1 min-h-0 deck">
            {deck.map((id, k) => (
              <div key={k}>{card(id, () => S(k))}</div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {beasts.map((v, k) => (
              <button
                key={k}
                className={pet === k ? "active" : ""}
                onClick={() => P(k)}
              >
                {beast(k)}
                {v.name}
                <small>
                  {v.buff} +{v.power}% · {v.duration}s
                </small>
              </button>
            ))}
          </div>
          {slot >= 0 && (
            <aside>
              <h2>{slot ? "副武器 " + slot : "主武器"} · 背包</h2>
              <small>數字為可用件數，零件時可交換已裝備武器</small>
              <div className="grid grid-cols-4 gap-1 flex-1 min-h-0">
                {bag.map((n, i) => {
                  const left = n - deck.filter((v) => v === i).length;
                  return (
                    <div key={i}>
                      {card(
                        i,
                        () => {
                          if (left) equip(i);
                          else {
                            const j = deck.indexOf(i);
                            D(
                              deck.map((v, k) =>
                                k === slot ? i : k === j ? deck[slot] : v,
                              ),
                            );
                            S(-1);
                          }
                        },
                        true,
                        !left && deck[slot] < 0 && deck.indexOf(i) === 0,
                        left,
                      )}
                    </div>
                  );
                })}
              </div>
              {!!slot && <button onClick={() => equip(-1)}>卸下</button>}
              <button onClick={() => S(-1)}>關閉</button>
            </aside>
          )}
        </section>
      )}
      {page === 2 && (
        <section>
          <div className="grid grid-cols-2 gap-5 text-sm">
            <div>
              火 ✦ 枯冠王　{f.boss}
              {bar(f.boss, 18000)}攻擊 {4 - (f.time % 4)}s
              {bar(f.time % 4, 4, "#f6ac59")}
            </div>
            <div>
              {h.name}　{f.hp} / {h.hp}
              {bar(f.hp, h.hp, "#62c9ad")}
              {f.atkEnd > f.time && "攻↑ "}
              {f.defEnd > f.time && "防↑ "}
              {f.aura > f.time && "全隊" + p.buff + "↑"}
            </div>
          </div>
          <div className="arena" key={f.seq}>
            <Skull />
            <div>{portrait}</div>
            <span>
              <Shield /> AI 守衛
            </span>
            <strong>{f.msg}</strong>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              SP　{f.sp} / 100{bar(f.sp, 100, "#65beff")}
            </div>
            <button onClick={() => F(act(f, "cast"))} disabled={f.used}>
              {beast(pet)}{" "}
              {f.cast
                ? f.cast + "s 詠唱"
                : f.used
                  ? "已召喚"
                  : p.name + " · 召喚"}
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1 h-[22%]">
            {f.hand.map((v, i) => (
              <div key={i}>
                {card(
                  v,
                  () => {
                    F(act(f, i));
                    navigator.vibrate?.(24);
                  },
                  true,
                  !!f.reload || v < 0 || weapons[v].cost > f.sp,
                )}
              </div>
            ))}
          </div>
          <small>
            牌庫 {f.pile.length}/{f.pool.length}　·　
            {f.reload ? "重新裝填 " + f.reload + "s" : "Reload"}{" "}
          </small>
          {bar(5 - f.reload, 5, "#cca76a")}
          {end && (
            <aside className="justify-center">
              <h1>{f.hp ? "霧林破曉" : "誓約破碎"}</h1>
              <button onClick={() => F(fresh())}>再次挑戰</button>
            </aside>
          )}
        </section>
      )}
      {page === 3 && (
        <section className="justify-center">
          <h2>永夜祈願</h2>
          <small>十二種武器等機率 · 自動收入背包</small>
          {loot.length ? (
            <div key={gems} className="loot grid grid-cols-5 gap-1 h-[45%]">
              {loot.map((v, i) => (
                <div key={i}>{card(v, () => open(1))}</div>
              ))}
            </div>
          ) : (
            <div className="seal">
              <Gem />
            </div>
          )}
          {[1, 10].map((n) => (
            <button
              key={n}
              className="red"
              disabled={gems < n * 30}
              onClick={() => draw(n)}
            >
              {n === 1 ? "單抽" : "十連抽"}　<Gem /> {n * 30}
            </button>
          ))}
          {gems < 30 && <button onClick={() => G(3000)}>領取測試魔晶石</button>}
        </section>
      )}
      <nav className="grid grid-cols-4">
        {[Castle, Layers, Swords, Gem].map((Icon, k) => (
          <button
            key={k}
            className={page === k ? "active" : ""}
            onClick={() => open(k)}
          >
            <Icon />
            {["主頁", "編組", "戰鬥", "轉蛋"][k]}
          </button>
        ))}
      </nav>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
