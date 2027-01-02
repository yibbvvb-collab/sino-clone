import { CharacterSprite } from "./components/CharacterSprite";
import { active } from "./jobs";
import { Badge } from "./Jobs";
import { type Account, victoryGold } from "./inventory";
import { useEffect, useState } from "react";
import { Skull, Ghost } from "lucide-react";
import { act, start, buff, labels } from "./battle";
import { byId, elements, heroes, nightmares } from "./data/gameData";
import { Art } from "./art";
import { Library } from "./title/TitleScreen";
import type { Chapter } from "./story/storyData";
import { card, bar } from "./cards";
function begin(u: Account, c: Chapter) {
  const f = start(
    u.deckWeaponIds,
    u.hero,
    u.equippedNightmareIds,
    u.weaponLevels,
  );
  const max = Math.round(f.boss * c.ratio);
  return {
    f: { ...f, boss: max },
    wave: 1,
    max,
    delay: 0,
    auto: false,
    logs: [c.name],
  };
}
type State = ReturnType<typeof begin>;
function advance(s: State, key: string | number) {
  if (s.f.reward) return s;
  if (key === "auto") return { ...s, auto: !s.auto };
  if (s.delay) {
    if (key !== "tick") return s;
    if (s.delay > 1) return { ...s, delay: s.delay - 1 };
    const wave = s.wave + 1,
      max = wave === 3 ? 3000 : s.max;
    const { deck, hero, pets, hand, pile } = s.f;
    const fill = hand.filter(Boolean);
    const pool = [...pile];
    if (fill.length + pool.length < 5) {
      const unused = [...deck];
      for (const id of [...fill, ...pool]) unused.splice(unused.indexOf(id), 1);
      const more = start(unused, hero, pets, s.f.levels);
      pool.push(...more.hand, ...more.pile);
    }
    return {
      ...s,
      wave,
      max,
      delay: 0,
      logs: ["WAVE " + wave, ...s.logs],
      f: {
        ...s.f,
        boss: max,
        popups: [],
        hand: fill.concat(pool.splice(0, 5 - fill.length)),
        pile: pool,
      },
    };
  }
  const before = s.f;
  let f = act(before, key);
  if (key === "tick" && s.auto && !f.reward && !f.reload && f.time % 12 === 0) {
    const i = f.hand.findIndex((id) => id && byId[id].spCost <= f.sp);
    if (i !== -1) f = act(f, i);
  }
  const logs = [
    ...f.popups
      .filter((p) => p.id > before.seq)
      .map(
        (p) =>
          Math.floor(f.time / 10) +
          "s · " +
          (p.left === 20 ? "敵方 " : p.left === 76 ? "我方 " : "") +
          p.text,
      ),
    ...s.logs,
  ].slice(0, 40);
  if (f.boss === 0 && s.wave < 3) {
    return {
      ...s,
      logs,
      delay: 10,
      f: {
        ...f,
        reward: 0,
        cast: Math.max(0, before.cast - Number(key === "tick")),
      },
    };
  }
  return { ...s, f, logs };
}
export function BattlePage({
  user,
  level,
  leave,
  retry,
  finish,
  bonus: entryBonus,
}: {
  user: Account;
  level: Chapter;
  leave: () => void;
  retry: () => void;
  finish: (n: number) => void;
  bonus: number;
}) {
  const [bonus] = useState(entryBonus);
  const [s, set] = useState(() => begin(user, level)),
    [modal, M] = useState("");
  const { f, wave, delay } = s,
    h = heroes[f.hero];
  const play = (k: string | number) => set((o) => advance(o, k));
  useEffect(() => {
    if (f.reward) {
      finish(f.reward);
      return;
    }
    const id = setInterval(() => play("tick"), 100);
    return () => clearInterval(id);
  }, [f.reward]);
  useEffect(() => {
    if (f.shake) navigator.vibrate?.(24);
  }, [f.shake]);
  const portrait = (
    <CharacterSprite
      variant="portrait"
      characterId={h.imageUrl}
      name={h.name}
    />
  );
  return (
    <section className="duel">
      <div className="flex justify-between">
        <b>WAVE {wave}/3</b>
        {level.mode === "共鬥" && "支援 CPU"}
        <span>
          {level.id}　{Math.floor(f.time / 600)}:
          {String(Math.floor(f.time / 10) % 60).padStart(2, "0")}
        </span>
      </div>
      <div className="speech">
        <div>{portrait}</div>
        <p>
          <span className="battleTitle">
            <Badge hero={f.hero} special={active(user) !== h.job} />
            {active(user)}{" "}
          </span>
          {
            [
              "翻開第一頁，小心墨裡的眼睛。",
              "別回頭，書架正在合攏。",
              "枯冠王，交出最後的名字。",
            ][wave - 1]
          }
        </p>
      </div>
      <div className="stage">
        <Library />
        <div className="pages" />
        <div className="enemy">
          {elements[f.element]} · {["蠹書靈", "縫影群", "枯冠王"][wave - 1]}{" "}
          {(6 - (f.time % 60) / 10).toFixed(1)}s{bar(f.boss, s.max)}
          {f.boss}/{s.max}
        </div>
        <div className="team">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={
                f.time >= 50 &&
                f.time % 50 < 7 &&
                Math.floor(f.time / 50) % 2 === i % 2
                  ? "assist"
                  : ""
              }
            >
              CPU
              <Badge hero={i % 2} special={i >= 2} />
              {bar(1, 1, "#867947")}
            </div>
          ))}
        </div>
        <div className="lead" data-job={active(user)}>
          <CharacterSprite
            variant="chibi"
            characterId={h.imageUrl}
            name={h.name}
          />
        </div>
        <div className="foe">
          {wave === 3 ? (
            <Skull />
          ) : (
            <>
              <Ghost />
              <Ghost />
              <Ghost />
            </>
          )}
        </div>
        {f.popups.map((p) => (
          <strong
            key={p.id}
            style={{
              left: 100 - p.left + "%",
              top: p.top + "%",
              color: p.color,
            }}
          >
            {p.text}
          </strong>
        ))}
        {delay > 0 && <b className="banner">WAVE CLEAR</b>}
        {wave === 3 && <b className="banner boss">BOSS APPEARED</b>}
      </div>
      <small>
        HP {f.hp}/1000　
        {Object.keys(labels).map((c) =>
          buff(f, c) ? labels[c] + Math.round(buff(f, c) * 100) + "% " : "",
        )}
        {f.cast > 0 && "詠唱 " + (f.cast / 10).toFixed(1) + "s"}
      </small>
      {bar(f.hp, 1000, "#997049")}
      <div className="controls">
        <button disabled={!!f.used || !!delay} onClick={() => M("召喚")}>
          <Skull />
          召喚
        </button>
        <div className="flex-1">
          SP {f.sp}/200{bar(f.sp, 200, "#d4af6a")}
          <small>
            牌庫 {f.pile.length}/{f.deck.length}
          </small>
        </div>
        <button
          disabled={!!delay || !!f.reload || f.sp < 20}
          onClick={() => play("reload")}
        >
          SP回復<small>Reload −20</small>
        </button>
      </div>
      <div className="hand">
        {f.hand.map((id, i) => (
          <div key={i} className={byId[id]?.rarity}>
            {card(
              id,
              () => play(i),
              true,
              !!delay || !!f.reload || !id || byId[id].spCost > f.sp,
            )}
          </div>
        ))}
        {(!!f.reload || !f.hand.some(Boolean)) && (
          <b>
            {f.reload
              ? "Reload 倒數中 " + (f.reload / 10).toFixed(1) + "s"
              : "等待 SP 回復中…（需 20 SP）"}
          </b>
        )}
      </div>
      <footer className="grid grid-cols-3">
        <button onClick={() => M("記錄")}>記錄</button>
        <button className={s.auto ? "lit" : ""} onClick={() => play("auto")}>
          AUTO
        </button>
        <button onClick={() => M("撤退")}>主頁</button>
      </footer>
      {f.reward ? (
        <aside className="justify-center">
          <h1>{f.hp ? "勝利" : "戰敗"}</h1>魔晶石 +
          {f.reward + (f.hp ? bonus : 0)}
          {f.hp > 0 && <p>Gold +{victoryGold}</p>}
          <button onClick={retry}>再戰</button>
          <button onClick={leave}>返回主頁</button>
        </aside>
      ) : (
        modal && (
          <aside className="justify-center">
            <h2>{modal === "撤退" ? "確定要放棄戰鬥嗎？" : modal}</h2>
            {modal === "記錄" && (
              <div className="overflow-auto">
                {s.logs.map((l, i) => (
                  <p key={i}>{l}</p>
                ))}
              </div>
            )}
            {modal === "撤退" && <button onClick={leave}>確認撤退</button>}
            {modal === "召喚" &&
              (f.pets.length
                ? nightmares
                    .filter((n) => f.pets.includes(n.id))
                    .map((n) => (
                      <button
                        key={n.id}
                        disabled={f.sp < n.spCost || !!delay}
                        onClick={() => {
                          play(n.id);
                          M("");
                        }}
                      >
                        <Art path={n.imageUrl}>
                          <Skull />
                        </Art>{" "}
                        {n.name} · {labels[n.channel]}
                        {n.value}% · {n.spCost} SP
                      </button>
                    ))
                : "未裝備夢魘")}
            <button onClick={() => M("")}>繼續戰鬥</button>
          </aside>
        )
      )}
    </section>
  );
}
