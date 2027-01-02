import { CharacterSprite } from "./components/CharacterSprite";
import { LockKeyhole, Sword, Scale, Feather, Axe } from "lucide-react";
import { jobs } from "./jobs";
import { heroes, byId } from "./data/gameData";
import type { Account } from "./inventory";
export function Badge({
  hero,
  special = false,
}: {
  hero: number;
  special?: boolean;
}) {
  const Icon = special ? (hero ? Scale : Axe) : hero ? Feather : Sword;
  return (
    <span className="jobSeal">
      <Icon strokeWidth={1.5} />
    </span>
  );
}
export function Selector({
  u,
  select,
  close,
}: {
  u: Account;
  select: (hero: number, id: string) => void;
  close: () => void;
}) {
  return (
    <aside className="folio jobPicker" role="dialog" aria-label="切換角色/職業">
      <h2>切換角色/職業</h2>
      <div className="choices">
        {heroes.map((h, i) => {
          const j = jobs[i],
            locked = !u.unlockedJobs[j.id];
          return (
            <div key={j.id}>
              <span className="spriteSample">
                <CharacterSprite
                  variant="portrait"
                  characterId={h.imageUrl}
                  name={h.name}
                />
              </span>
              <b>{h.name}</b>
              <button
                aria-pressed={
                  u.hero === i && u.activeJobByCharacter[i] === "base"
                }
                onClick={() => select(i, "base")}
              >
                <Badge hero={i} />
                {h.job}
              </button>
              <button
                disabled={locked}
                aria-pressed={
                  u.hero === i && u.activeJobByCharacter[i] === j.id
                }
                onClick={() => select(i, j.id)}
              >
                <Badge hero={i} special />
                {j.title}
                {locked && (
                  <span>
                    <LockKeyhole /> 尚未解放
                  </span>
                )}
              </button>
              {locked && <p>卡池 A · {byId[j.weapon].name}</p>}
            </div>
          );
        })}
      </div>
      <button onClick={close}>關閉</button>
    </aside>
  );
}
