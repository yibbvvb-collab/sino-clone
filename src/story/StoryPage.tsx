import { BookOpen, Hourglass, Users, Crown } from "lucide-react";
import { Art } from "../art";
import { heroes } from "../data/gameData";
import { chapters, type Chapter } from "./storyData";
export function StoryPage({
  mode,
  choose,
  hero,
  select,
  cleared,
  begin,
}: {
  mode: string;
  choose: (m: string) => void;
  hero: number;
  select: (i: number) => void;
  cleared: string[];
  begin: (c: Chapter) => void;
}) {
  return (
    <section className="story">
      <h2>{mode || "物語"}</h2>
      {!mode ? (
        ["故事", "活動", "共鬥"].map((m, i) => {
          const Icon = [BookOpen, Hourglass, Users][i];
          return (
            <button key={m} className="paper" onClick={() => choose(m)}>
              <Icon />
              {m}
              <small>
                {["第一章 · 灰之書", "強化素材與討伐", "支援 CPU · 免 AP"][i]}
              </small>
            </button>
          );
        })
      ) : (
        <>
          {mode === "故事" && (
            <>
              <div className="flex gap-2">
                {heroes.map((h, i) => (
                  <button
                    className={"flex-1 " + (i === hero ? "active" : "")}
                    key={i}
                    onClick={() => select(i)}
                  >
                    <Art path={h.imageUrl}>
                      <Crown />
                    </Art>{" "}
                    {h.name}
                  </button>
                ))}
              </div>
              <small>第一章 · 灰之書</small>
            </>
          )}
          {chapters
            .filter((c) => c.mode === mode)
            .map((c) => (
              <button className="paper" key={c.id} onClick={() => begin(c)}>
                {cleared.includes(c.id) && <Crown />} {c.id}　{c.name}
                <small>
                  AP {c.ap}　難度 {"★".repeat(c.difficulty)}　首通 +{c.first}{" "}
                  魔晶石
                </small>
              </button>
            ))}
          <button onClick={() => choose("")}>返回物語</button>
        </>
      )}
    </section>
  );
}
