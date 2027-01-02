import { jobs, mapPool, outcomes, type Pool } from "./jobs";
import { Badge } from "./Jobs";
import { heroes } from "./data/gameData";
import { useEffect, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import { byId } from "./data/gameData";
import { draw } from "./battle";
import { scaled, type Account } from "./inventory";
import { Stats } from "./Workshop";
import { card } from "./cards";

function Marionettes() {
  return (
    <svg
      className="players"
      viewBox="0 0 330 180"
      stroke="#d4af6a"
      strokeWidth="2"
      fill="#312219"
      aria-hidden
    >
      {[1, -1].map((k) => (
        <g
          key={k}
          transform={
            "translate(" + (k === 1 ? 68 : 262) + " 0) scale(" + k + " 1)"
          }
        >
          <path d="M-42 0v99M41 0v70M0 0v38" strokeWidth=".8" />
          <path d="M-10 120l-7 39-13 6 20 2 11-35 14 33 18-2-12-6-12-41M-12 82l-20 26-10-9-4 7 16 15 20-16m24-21 16 12 11-27 6 4-11 39-25-8" />
          <path
            fill={k === 1 ? "#60271c" : "#384144"}
            d="M-17 80Q0 95 17 80L31 135 0 126-31 135Z"
          />
          <circle cy="59" r="26" fill="#eed9a9" />
          <path d="M-28 56Q-12 37 27 51L18 22 5 33-8 16-14 35-30 29Z" />
          <path
            d="M-17 56l12 6-10 4zm34 0L5 62l10 4zM-8 72q8 5 16-2"
            stroke="#4a1414"
          />
          <circle r="4" cy="103" />
        </g>
      ))}
    </svg>
  );
}
function Clock() {
  return (
    <svg
      className="clock"
      viewBox="-120 -120 240 240"
      fill="none"
      stroke="#d4af6a"
      aria-hidden
    >
      <g className="gear">
        {Array.from({ length: 36 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 10 + ")"}
            d="M-5-105v-12H5v12"
            strokeWidth="4"
          />
        ))}
        <circle r="104" strokeWidth="6" />
      </g>
      <circle r="94" />
      <circle r="70" />
      {"I II III IV V VI VII VIII IX X XI XII".split(" ").map((n, i) => (
        <text
          key={n}
          transform={"rotate(" + 30 * (i + 1) + ")"}
          y="-76"
          textAnchor="middle"
        >
          {n}
        </text>
      ))}
      <path d="M-42-40L0 0 19-63" strokeWidth="4" />
    </svg>
  );
}
type Phase =
  "idle" | "curtain" | "pull" | "dolls" | "books" | "reveal" | "result";
const cues: Partial<Record<Phase, [Phase, number]>> = {
  curtain: ["pull", 750],
  pull: ["dolls", 1500],
  dolls: ["books", 1000],
  books: ["reveal", 950],
};
export function Gacha({
  u,
  buy,
  open,
}: {
  u: Account;
  buy: (ids: string[], pool: Pool) => void;
  open: (p: number) => void;
}) {
  const [phase, P] = useState<Phase>("idle"),
    [pick, I] = useState(false),
    [ids, L] = useState<string[]>([]),
    [seen, S] = useState<number[]>([]);
  const [pool, change] = useState<Pool>("A");
  const [report, reportDraw] = useState<ReturnType<typeof outcomes>>();
  const job = jobs[Number(pick)];
  const lock = useRef(false);
  const isDrawing = phase !== "idle" && phase !== "result";
  useEffect(() => {
    const cue = cues[phase];
    if (!cue) return;
    const timer = setTimeout(
      () => P((old) => (old === phase ? cue[0] : old)),
      cue[1],
    );
    return () => clearTimeout(timer);
  }, [phase]);
  function roll(n: number) {
    if (lock.current || isDrawing || u.gems < 30 * n) return;
    lock.current = true;
    const result = mapPool(draw(n), pool);
    reportDraw(outcomes(result, pool, u.unlockedJobs));
    buy(result, pool);
    L(result);
    S([]);
    P("curtain");
  }
  const w = scaled(job.weapon, u.weaponLevels);
  return (
    <section className="showcase">
      <Clock />
      {phase === "idle" ? (
        <>
          <div className="poolTabs">
            <button aria-pressed={pool === "A"} onClick={() => change("A")}>
              A · 職業解放 Pick Up 池
            </button>
            <button aria-pressed={pool === "B"} onClick={() => change("B")}>
              B · 常駐裝備強化池
            </button>
          </div>
          <div className="folio pickup">
            {pool === "A" ? (
              <>
                <b>職業解放機率 UP · SS 內各 50%</b>
                <div className="preview">
                  <Badge hero={job.hero} special />
                  {heroes[job.hero].name} / {job.title}{" "}
                  {u.unlockedJobs[job.id] ? "已解放" : ""}
                </div>
              </>
            ) : (
              <b>全武器常駐 · 提升裝備綜合值</b>
            )}
            <div className="feature">
              <button onClick={() => I(!pick)}>‹</button>
              {card(w.id, () => I(!pick))}
              <button onClick={() => I(!pick)}>›</button>
            </div>
            <b>
              {w.rarity}　{w.name}
            </b>
            <p>
              注目技能 · {pick ? "魔法治療" : "物理傷害"}　Cost {w.spCost} SP
            </p>
            <Stats w={w} />
          </div>
          <small>SS 3%　S 15%　A 82% · 十連必得 S 以上</small>
          {[1, 10].map((n) => (
            <button
              className="velvet"
              key={n}
              disabled={isDrawing || u.gems < n * 30}
              onClick={() => roll(n)}
            >
              {n}次扭蛋（{30 * n} 魔晶石）
            </button>
          ))}
        </>
      ) : (
        <>
          {["curtain", "pull", "dolls"].includes(phase) ? (
            <>
              <p className="speechPaper">
                {phase === "dolls"
                  ? "翻開吧，命運已經寫好了。"
                  : "繩子的另一端，拴著誰的願望？"}
              </p>
              <Marionettes />
              {phase === "pull" && (
                <button className="cord" onClick={() => P("dolls")}>
                  PULL
                </button>
              )}
              {phase === "curtain" && <div className="curtain" />}
            </>
          ) : (
            <>
              <h2>{phase === "result" ? "契約成立" : "命運之書"}</h2>
              <div className={"volumes " + (ids.length === 1 ? "single" : "")}>
                {ids.map((id, i) => (
                  <div key={i}>
                    {phase === "result" || seen.includes(i) ? (
                      card(id, () => open(7), false, phase !== "result")
                    ) : (
                      <button
                        aria-label={"翻開第" + (i + 1) + "本"}
                        className={"volume " + byId[id].rarity}
                        disabled={phase !== "reveal"}
                        onClick={() => {
                          const a = [...seen, i];
                          S(a);
                          if (a.length === ids.length) P("result");
                        }}
                      >
                        <BookOpen />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {phase === "reveal" && (
                <button className="velvet" onClick={() => P("result")}>
                  全部翻開（Open All）
                </button>
              )}
              {phase === "result" && (
                <>
                  {report && report.newJobs.length > 0 && (
                    <div className="unlock">
                      JOB 解放！獲得新職業皮膚
                      <br />
                      {report.newJobs.join(" · ")}
                    </div>
                  )}
                  {report && report.copies.length > 0 && (
                    <small>SS 副本獲得 × {report.copies.length}</small>
                  )}
                  <p>武器已收入背包，請至編組或強化販售</p>
                  <button
                    onClick={() => {
                      lock.current = false;
                      P("idle");
                    }}
                  >
                    返回扭蛋
                  </button>
                </>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
