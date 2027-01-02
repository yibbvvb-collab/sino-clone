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
  buy: (ids: string[]) => void;
  open: (p: number) => void;
}) {
  const [phase, P] = useState<Phase>("idle"),
    [pick, I] = useState(false),
    [ids, L] = useState<string[]>([]),
    [seen, S] = useState<number[]>([]);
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
    const result = draw(n);
    buy(result);
    L(result);
    S([]);
    P("curtain");
  }
  const w = scaled(pick ? "weapon_07" : "weapon_01", u.weaponLevels);
  return (
    <section className="showcase">
      <Clock />
      {phase === "idle" ? (
        <>
          <h2>永夜劇場</h2>
          <div className="folio pickup">
            <b>PICK UP　·　常駐開放</b>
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
const stickers = ["了解！", "好睏…", "殺光他們！", "不愧是你！"];
const tales = [
  "鐘敲十三下，影子就能自由行走。",
  "你的名字，怎麼寫在最後一頁？",
  "把願望藏好，烏鴉會偷走它。",
  "今晚是誰在替月亮上發條？",
  "提線斷了，我們還能一起跳舞嗎？",
];
export function Chat() {
  const [value, V] = useState(""),
    [lines, L] = useState<string[]>(["絲絨：夜深了，說個故事給我們聽吧。"]);
  const scroll = useRef<HTMLDivElement>(null),
    timers = useRef(new Set<number>());
  useEffect(() => {
    const box = scroll.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [lines]);
  useEffect(() => {
    const pending = timers.current,
      view = window.visualViewport;
    const resize = () =>
      document.documentElement.style.setProperty(
        "--chatHeight",
        (view?.height ?? innerHeight) + "px",
      );
    resize();
    const observer = new ResizeObserver(() => {
      const box = scroll.current;
      if (box) box.scrollTop = box.scrollHeight;
    });
    if (scroll.current) observer.observe(scroll.current);
    view?.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      view?.removeEventListener("resize", resize);
      document.documentElement.style.removeProperty("--chatHeight");
      pending.forEach((t) => clearTimeout(t));
      pending.clear();
    };
  }, []);
  function send(msg: string) {
    if (!msg.trim()) return;
    const add = (text: string) => L((lines) => [...lines, text].slice(-100));
    add("我：" + msg.trim());
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      add(
        (Math.random() < 0.5 ? "絲絨" : "木偶師") +
          "：" +
          tales[Math.floor(Math.random() * tales.length)],
      );
    }, 650);
    timers.current.add(timer);
  }
  return (
    <section className="puppetChat">
      <Marionettes />
      <div ref={scroll} className="messages" role="log">
        {lines.map((text, i) => (
          <p key={i} className="speechPaper">
            {text}
          </p>
        ))}
      </div>
      <div className="stamps">
        {stickers.map((t) => (
          <button key={t} aria-label={t} onClick={() => send(t)}>
            <svg viewBox="0 0 100 48">
              <path
                d="M2 24 10 4H90L98 24 90 44H10Z"
                stroke="#d4af6a"
                strokeWidth="2"
                fill="#472d1a"
              />
              <text
                fill="#e8d8b5"
                x="50"
                y="30"
                textAnchor="middle"
                fontSize="15"
              >
                {t}
              </text>
            </svg>
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(value);
          V("");
        }}
      >
        <input
          maxLength={200}
          placeholder="寫給人偶的話…"
          value={value}
          onChange={(e) => V(e.target.value)}
        />
        <button disabled={!value.trim()}>送出</button>
      </form>
    </section>
  );
}
