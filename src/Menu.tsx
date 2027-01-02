import { characterIdFromPath } from "./utils/characterAssets";
import { useState } from "react";
import { heroes, weapons, nightmares } from "./data/gameData";
import { chapters, type Chapter } from "./story/storyData";
import { MonologueOverlay } from "./story/MonologueOverlay";
import { type Account, levelOf } from "./inventory";
const options = ["背包", "通關記錄", "旅人手札", "換圖檔名對照表"];
export function Menu({
  u,
  open,
  title,
}: {
  u: Account;
  open: (i: number) => void;
  title: () => void;
}) {
  const [panel, P] = useState(-1),
    [story, R] = useState<Chapter>();
  const records = chapters.filter((c) => u.cleared.includes(c.id));
  if (story)
    return (
      <div className="replay">
        <MonologueOverlay
          lines={story.lines}
          back={() => R(undefined)}
          done={() => R(undefined)}
        />
      </div>
    );
  return (
    <section className="desk">
      <h2>藏書室</h2>
      <small>
        Rank {u.rank} · EXP {u.exp}/1000 · Gold {u.gold}
      </small>
      {options.map((v, i) => (
        <button key={v} onClick={() => P(i)}>
          {v}
        </button>
      ))}
      <button onClick={title}>返回封面</button>
      {panel >= 0 && (
        <aside className="folio">
          <h2>{options[panel]}</h2>
          <div className="catalog">
            {panel === 3 ? (
              <>
                <p>public/assets/</p>
                {heroes.map((h) => (
                  <p key={h.name}>
                    chibi/chibi_{characterIdFromPath(h.imageUrl)}.png 或 .jpg　
                    {h.name}
                  </p>
                ))}
                {[...heroes, ...weapons, ...nightmares].map((v) => (
                  <p key={v.imageUrl}>
                    {v.imageUrl}　{v.name}
                  </p>
                ))}
              </>
            ) : (
              <>
                {panel > 0 && (
                  <>
                    {!records.length && <p>尚無通關紀錄</p>}
                    {records.map((c) => (
                      <button key={c.id} onClick={() => R(c)}>
                        回顧　{c.id} · {c.name}
                      </button>
                    ))}
                  </>
                )}
                {panel !== 1 && (
                  <>
                    <b>武器圖鑑 · 已裝備 / 持有</b>
                    {weapons
                      .filter((w) => u.ownedWeaponIds.includes(w.id))
                      .map((w) => (
                        <p key={w.id}>
                          {w.rarity}　{w.name}　Lv.
                          {levelOf(u.weaponLevels, w.id)}　
                          {u.deckWeaponIds.filter((id) => id === w.id).length}/
                          {u.ownedWeaponIds.filter((id) => id === w.id).length}
                        </p>
                      ))}
                  </>
                )}
              </>
            )}
          </div>
          {panel === 0 && <button onClick={() => open(1)}>前往編組</button>}
          <button onClick={() => P(-1)}>關閉</button>
        </aside>
      )}
    </section>
  );
}
