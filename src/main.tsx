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
import { ArrowUpRight, CircleDot, ChessPawn } from "lucide-react";
import {
  heroes,
  initial,
  weapons,
  byId,
  nightmares,
  types,
  elements,
} from "./data/gameData";
import { Art, Portrait } from "./art";
import { act, start, auto, draw, buff, labels, totals, score } from "./battle";
import "./style.css";
function bar(n: number, max: number, color = "#cb3953") {
  return (
    <div className="bar">
      <div style={{ width: (n / max) * 100 + "%", background: color }} />
    </div>
  );
}
function card(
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
    <button className={"card " + w.element} disabled={disabled} onClick={click}>
      <small>
        {w.rarity} · {detail ? types[w.type] : elements[w.element]}
      </small>
      <Art path={w.imageUrl}>
        <Icon />
      </Art>
      {w.name}
      {detail && <small>SP {w.spCost}</small>}
      {count && <em>{count}</em>}
    </button>
  );
}
function petIcon(i: number) {
  const Icon = [Bird, Moon, Leaf][i];
  return (
    <Art path={nightmares[i].imageUrl}>
      <Icon />
    </Art>
  );
}
const save = "ashen-v2";
function App() {
  const [user, set] = useState<typeof initial>(
    () => JSON.parse(localStorage.getItem(save) ?? "null") ?? initial,
  );
  useEffect(() => localStorage.setItem(save, JSON.stringify(user)), [user]);
  const {
    hero,
    gems,
    deckWeaponIds: deck,
    ownedWeaponIds: bag,
    equippedNightmareIds: pets,
  } = user;
  const h = heroes[hero],
    stats = totals(deck, hero);
  const [page, go] = useState(0),
    [slot, S] = useState(-1),
    [loot, L] = useState<string[]>([]),
    [confirm, C] = useState(false);
  const fresh = () => start(deck, hero, pets);
  const [f, F] = useState(fresh);
  const running = page === 2 && !f.reward;
  const play = (key: string | number) => F((old) => act(old, key));
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => play("tick"), 100);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (f.reward) {
      set((u) => ({ ...u, gems: u.gems + f.reward }));
      C(false);
    }
  }, [f.reward]);
  useEffect(() => {
    if (f.shake) navigator.vibrate?.(25);
  }, [f.shake]);
  function open(i: number) {
    if (i === 2 && deck.length < 5) {
      alert("至少需裝備 5 把武器才能出戰");
      return;
    }
    if (i === 2 || page === 2) F(fresh());
    go(i);
    C(false);
    S(-1);
    L([]);
  }
  function equip(id: string) {
    const a = [...deck];
    a.splice(slot, 1, ...(id ? [id] : []));
    set({ ...user, deckWeaponIds: a });
    S(-1);
  }
  function pull(n: number) {
    if (gems < n * 30) return;
    const ids = draw(n);
    L(ids);
    set({ ...user, gems: gems - n * 30, ownedWeaponIds: [...bag, ...ids] });
  }
  const portrait = (
    <Art path={h.imageUrl}>
      <Portrait priest={!!hero} />
    </Art>
  );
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
        <b>Lv.1</b>
        <div>AP 100/100{bar(100, 100, "#68cbbd")}</div>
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
            <button onClick={() => set({ ...user, hero: 1 - hero })}>
              {h.name} · {h.job}　切換角色 ›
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
          <b>
            {h.name}　{types[h.favoriteWeaponType as keyof typeof types]}{" "}
            +20%　綜合值 {score(stats)}
          </b>
          <div className="flex justify-around">
            {Object.values(stats).map((v, i) => (
              <small key={i}>
                {["物攻", "魔攻", "物防", "魔防"][i]} {v}
              </small>
            ))}
          </div>
          <button onClick={() => set({ ...user, deckWeaponIds: auto(bag) })}>
            最強自動編組　◇　{deck.length}/20
          </button>
          <div className="grid grid-cols-5 gap-1 flex-1 min-h-0 deck">
            {Array.from({ length: 20 }, (_, k) => (
              <div key={k}>{card(deck[k], () => S(k))}</div>
            ))}
          </div>
          <small>夢魘 {pets.length}/5　·　點擊裝卸</small>
          <div className="grid grid-cols-3 gap-1">
            {nightmares.map(({ id, name }, i) => {
              const on = pets.includes(id);
              return (
                <button
                  key={id}
                  className={on ? "active" : ""}
                  onClick={() =>
                    set({
                      ...user,
                      equippedNightmareIds: on
                        ? pets.filter((k) => k !== id)
                        : [...pets, id].slice(0, 5),
                    })
                  }
                >
                  {petIcon(i)}
                  {name}
                  <small>{on ? "已裝備" : "未裝備"}</small>
                </button>
              );
            })}
          </div>
          {slot >= 0 && (
            <aside>
              <h2>背包 · {slot + 1}</h2>
              <small>已裝備 / 持有　·　可先卸下再換裝</small>
              <div className="grid grid-cols-4 gap-1 flex-1 min-h-0">
                {weapons.map(({ id }) => {
                  const n = bag.filter((v) => v === id).length,
                    k = deck.filter((v) => v === id).length;
                  return (
                    <div key={id}>
                      {card(id, () => equip(id), false, k >= n, k + "/" + n)}
                    </div>
                  );
                })}
              </div>
              {deck[slot] && <button onClick={() => equip("")}>卸下</button>}
              <button onClick={() => S(-1)}>關閉</button>
            </aside>
          )}
        </section>
      )}
      {page === 2 && (
        <section className="fight">
          <div className="flex gap-3 items-center">
            <button onClick={() => C(true)}>撤退</button>
            <div className="flex-1">
              <small>
                {elements[f.element]} ✦ 枯冠王　{f.boss}/3000　攻擊{" "}
                {(6 - (f.time % 60) / 10).toFixed(1)}s
              </small>
              {bar(f.boss, 3000)}
              {bar(f.time % 60, 60, "#f6ac59")}
            </div>
          </div>
          <div className="arena" key={f.shake}>
            <Skull />
            <div>{portrait}</div>
            <span>
              <ChessPawn />
              <ChessPawn />
            </span>
            {f.popups.map((p) => (
              <strong
                key={p.id}
                style={{ left: p.left + "%", top: p.top + "%", color: p.color }}
              >
                {p.text}
              </strong>
            ))}
          </div>
          <small>
            {h.name}　
            {Object.keys(labels).map((c) =>
              buff(f, c) ? labels[c] + Math.round(buff(f, c) * 100) + "% " : "",
            )}
          </small>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              HP {f.hp}/1000{bar(f.hp, 1000, "#62c9ad")}
            </div>
            <div>
              SP {f.sp}/200{bar(f.sp, 200, "#65beff")}
            </div>
          </div>
          <div className="flex gap-1 min-h-11">
            {nightmares.map(
              (n, i) =>
                pets.includes(n.id) && (
                  <button
                    key={n.id}
                    className="flex-1 text-xs"
                    disabled={!!f.used || f.sp < n.spCost}
                    onClick={() => play(n.id)}
                  >
                    {petIcon(i)}
                    {n.name}
                    <small>
                      {f.used === n.id && f.cast
                        ? "詠唱 " + (f.cast / 10).toFixed(1) + "s"
                        : f.used
                          ? "鎖定"
                          : labels[n.channel] + " · " + n.spCost + " SP"}
                    </small>
                  </button>
                ),
            )}
          </div>
          <div className="relative grid grid-cols-5 gap-1 h-[21%]">
            {f.hand.map((id, i) => (
              <div key={i}>
                {card(
                  id,
                  () => play(i),
                  true,
                  !!f.reload || !id || byId[id].spCost > f.sp,
                )}
              </div>
            ))}
            {(!!f.reload || !f.hand.some(Boolean)) && (
              <div className="absolute inset-0 grid place-items-center bg-black/80">
                {f.reload
                  ? "Reload 倒數中 " + (f.reload / 10).toFixed(1) + "s"
                  : "等待 SP 回復中…（需 20 SP）"}
              </div>
            )}
          </div>
          <button
            disabled={!!f.reload || f.sp < 20}
            onClick={() => play("reload")}
          >
            牌庫 {f.pile.length}/{deck.length}　·　Reload　20 SP{" "}
            {bar(50 - f.reload, 50, "#cca76a")}
          </button>
          {!!f.reward ? (
            <aside className="justify-center">
              <h1>{f.hp ? "勝利" : "戰敗"}</h1>
              <p>魔晶石 +{f.reward}</p>
              <button onClick={() => open(2)}>再戰</button>
              <button onClick={() => open(0)}>返回主頁</button>
            </aside>
          ) : (
            confirm && (
              <aside className="justify-center">
                <b>確定要放棄戰鬥嗎？</b>
                <button onClick={() => open(0)}>確認撤退</button>
                <button onClick={() => C(false)}>繼續戰鬥</button>
              </aside>
            )
          )}
        </section>
      )}
      {page === 3 && (
        <section className="justify-center">
          <h2>永夜祈願</h2>
          <small>SS 3% · S 15% · A 82%　十連必得 S 以上</small>
          {loot.length ? (
            <div key={gems} className="loot grid grid-cols-5 gap-1 h-[45%]">
              {loot.map((id, i) => (
                <div key={i}>{card(id, () => open(1))}</div>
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
              onClick={() => pull(n)}
            >
              {n === 1 ? "單抽" : "十連抽"}　<Gem /> {n * 30}
            </button>
          ))}
          <small>武器已收入背包，請至編組裝備</small>
        </section>
      )}
      <nav className="grid grid-cols-4">
        {[Castle, Layers, Swords, Gem].map((Icon, k) => (
          <button
            key={k}
            disabled={running}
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
