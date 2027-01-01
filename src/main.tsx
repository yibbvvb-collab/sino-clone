import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ChevronRight,
  Castle,
  Layers,
  BookOpen,
  Gem,
  Scroll,
  Backpack,
  User,
  FlaskRound,
  Ghost,
} from "lucide-react";
import { heroes, initial, weapons, nightmares, types } from "./data/gameData";
import { auto, draw, totals, score } from "./battle";
import { Art, Portrait } from "./art";
import { card, petIcon, bar } from "./cards";
import { TitleScreen } from "./title/TitleScreen";
import { StoryPage } from "./story/StoryPage";
import { MonologueOverlay } from "./story/MonologueOverlay";
import { CleaningGame, reward } from "./minigame/CleaningGame";
import { BattlePage } from "./BattlePage";
import type { Chapter } from "./story/storyData";
import "./style.css";
import "./sinoalice.css";
const defaults = {
  ...initial,
  rank: 1,
  exp: 0,
  ap: 100,
  gold: 0,
  cleared: [] as string[],
  day: "",
  runs: 0,
};
function today() {
  return new Date().toLocaleDateString("sv-SE");
}
const save = "ashen-v2";
function App() {
  const [user, set] = useState<typeof defaults>(() => ({
    ...defaults,
    ...JSON.parse(localStorage.getItem(save) ?? "{}"),
  }));
  useEffect(() => {
    const prior = JSON.parse(localStorage.getItem(save) ?? "{}");
    const quota =
      prior.day === today() &&
      (user.day !== prior.day || prior.runs > user.runs)
        ? { day: prior.day, runs: prior.runs }
        : {};
    localStorage.setItem(save, JSON.stringify({ ...user, ...quota }));
  }, [user]);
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
    [scene, show] = useState("title"),
    [mode, choose] = useState(""),
    [level, pick] = useState<Chapter>(),
    [ask, A] = useState(false),
    [round, R] = useState(0);
  function open(i: number) {
    go(i);
    S(-1);
    L([]);
    choose("");
    show("menu");
    A(false);
  }
  function enter(c: Chapter, fight = false) {
    if (deck.length < 5) return alert("至少需裝備 5 把武器才能出戰");
    if (user.ap < c.ap) return alert("AP 不足，可先掃除或參加共鬥");
    pick(c);
    if (fight) {
      set({ ...user, ap: user.ap - c.ap });
      R(round + 1);
    }
    show(fight ? "fight" : "mono");
  }
  const runs = user.day === today() ? user.runs : 0;
  function clean() {
    const day = today(),
      last = JSON.parse(localStorage.getItem(save) ?? "{}");
    const n = Math.max(runs, last.day === day ? last.runs : 0);
    if (n >= 3) {
      A(false);
      return alert("今日掃除已達上限");
    }
    const next = { ...user, day, runs: n + 1 };
    localStorage.setItem(save, JSON.stringify(next));
    set(next);
    A(false);
    show("clean");
  }
  function pay(n: number) {
    const a = reward(n);
    set((u) => ({
      ...u,
      gold: u.gold + a.gold,
      ap: Math.min(100, u.ap + a.ap),
      exp: (u.exp + a.exp) % 1000,
      rank: u.rank + Math.floor((u.exp + a.exp) / 1000),
    }));
  }
  const battleActive = scene === "fight";
  if (scene === "title")
    return (
      <main>
        <TitleScreen enter={() => open(0)} />
      </main>
    );
  if (scene === "clean")
    return (
      <main>
        <CleaningGame finish={pay} leave={() => open(0)} />
      </main>
    );
  if (level && scene === "mono")
    return (
      <main>
        <MonologueOverlay
          lines={level.lines}
          back={() => show("menu")}
          done={() => enter(level, true)}
        />
      </main>
    );
  if (level && battleActive)
    return (
      <main>
        <BattlePage
          key={round}
          user={user}
          level={level}
          leave={() => open(0)}
          retry={() => enter(level, true)}
          bonus={user.cleared.includes(level.id) ? 0 : level.first}
          finish={(n) =>
            set((u) => {
              const first = n === 50 && !u.cleared.includes(level.id);
              return {
                ...u,
                gems: u.gems + n + (first ? level.first : 0),
                cleared: first ? [...u.cleared, level.id] : u.cleared,
              };
            })
          }
        />
      </main>
    );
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
        <b>Rank {user.rank}</b>
        <div>
          AP {user.ap}/100{bar(user.ap, 100, "#d4af6a")}
        </div>
        <span className="flex gap-2">
          <Gem size={19} color="#d4af6a" />
          {gems.toLocaleString()}
        </span>
      </header>
      {page === 0 && (
        <section className="home">
          <button className="bottle" onClick={() => A(true)}>
            <FlaskRound />
            <Ghost className="tiny" />
            掃除
          </button>
          {ask && (
            <aside className="justify-center">
              <h2>開始淨化？</h2>滑動斬擊人偶 · 20 秒
              <p>今日剩餘 {3 - runs} 次，開始即計次</p>
              <button disabled={runs >= 3} onClick={clean}>
                開始掃除
              </button>
              <button onClick={() => A(false)}>取消</button>
            </aside>
          )}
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
            展開物語 <ChevronRight />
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
        <StoryPage
          mode={mode}
          choose={choose}
          hero={hero}
          select={(hero) => set({ ...user, hero })}
          cleared={user.cleared}
          begin={enter}
        />
      )}
      {page === 4 && (
        <section>
          <h2>背包</h2>
          <div className="grid grid-cols-4 gap-1 flex-1 min-h-0">
            {weapons.map((w) => (
              <div key={w.id}>
                {card(
                  w.id,
                  () => open(1),
                  false,
                  false,
                  deck.filter((v) => v === w.id).length +
                    "/" +
                    bag.filter((v) => v === w.id).length,
                )}
              </div>
            ))}
          </div>
          <small>已裝備 / 持有 · 點擊進入編組</small>
        </section>
      )}
      {page === 5 && (
        <section>
          <h2>通關記錄</h2>
          {user.cleared.join(" · ") || "尚未通關"}
          <button onClick={() => open(2)}>前往物語</button>
        </section>
      )}
      {page === 6 && (
        <section>
          <h2>旅人手札</h2>
          {h.name} · {h.job}
          <p>
            Rank {user.rank}　EXP {user.exp}/1000
          </p>
          Gold {user.gold}
          <p>今日掃除 {runs}/3</p>
          <button onClick={() => show("title")}>返回封面</button>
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
      <nav className="grid grid-cols-7">
        {[Castle, Layers, BookOpen, Gem, Backpack, Scroll, User].map(
          (Icon, k) => (
            <button
              key={k}

              className={page === k ? "active" : ""}
              onClick={() => open(k)}
            >
              <Icon />
              {["主頁", "編組", "物語", "轉蛋", "背包", "記錄", "個人"][k]}
            </button>
          ),
        )}
      </nav>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
