import { useEffect, useRef, useState } from "react";
import { Art, Portrait } from "./art";
import { heroes } from "./data/gameData";
import { active } from "./jobs";
import { Badge } from "./Jobs";
import type { Account } from "./inventory";

const players = [
  { name: "霧鐘", rank: 23, hero: 0 },
  { name: "縫書人", rank: 42, hero: 1 },
  { name: "灰燼信使", rank: 12, hero: 1 },
  { name: "銀燭", rank: 37, hero: 0 },
];
const stickers = [
  "請多指教",
  "好麻煩啊",
  "殺光光！",
  "了解！",
  "好睏…",
  "不愧是你！",
  "一起共鬥",
  "感謝支援",
  "晚安",
];
const voices = [
  "有人要一起挑戰枯冠王嗎？",
  "今天的素材關卡開了。",
  "在灰之書的最後一頁等你。",
  "剛才差點來不及召喚夢魘。",
  "有誰看見失落的書籤？",
];
const replies = [
  "收到，我在書庫門口等你。",
  "讓我替你守住身後。",
  "這次可別忘記帶上法杖。",
  "了解！",
];
function Stamp({ index }: { index: number }) {
  return (
    <svg
      className="stamp"
      viewBox="0 0 100 88"
      stroke="#633e25"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-label={stickers[index]}
    >
      <path fill="#e8d8b5" d="M3 10L12 2H88L97 10V78L88 86H12L3 78Z" />
      <g fill={["#756581", "#ba955d", "#912f26", "#64442c"][index % 4]}>
        <path
          d={
            [
              "M17 57Q9 6 50 9Q88 5 84 58L66 51H32Z",
              "M21 58Q5 35 23 16L32 24Q50 1 68 24L77 16Q95 35 79 58Z",
              "M11 60L27 13 50 5 73 13 89 60Z",
              "M22 24L28 8 49 20 74 8 80 25V55H22Z",
            ][index % 4]
          }
        />
        <ellipse cx="50" cy="39" rx="23" ry="19" fill="#f6dfb7" />
        <path d="M27 37Q32 5 64 20L75 36 52 24 55 32 42 26Z" />
        <path
          fill="none"
          strokeLinecap="round"
          d={
            index % 2
              ? "M34 40l9 1m14 0 9-1M46 49h8"
              : "M34 41q5-7 9 0m14 0q5-7 9 0M46 47q4 8 8 0"
          }
        />
      </g>
      <path fill="#57331e" d="M4 60H96L90 70 96 82H4L10 70Z" />
      <text
        x="50"
        y="76"
        textAnchor="middle"
        fontSize="14"
        stroke="none"
        fill="#fff1c8"
      >
        {stickers[index]}
      </text>
    </svg>
  );
}
type Message = { who: number; text: string; stamp?: number };
function append(a: Message[], m: Message) {
  return [...a, m].slice(-100);
}
export function Chat({ u }: { u: Account }) {
  const [channels, set] = useState<Message[][]>([
    [
      { who: 0, text: voices[0] },
      { who: 1, text: voices[1] },
    ],
    [{ who: 2, text: "今晚在公會閱覽室集合。" }],
  ]);
  const [tab, T] = useState(0),
    [panel, P] = useState(false),
    [draft, D] = useState("");
  const log = useRef<HTMLDivElement>(null),
    queue = useRef(0),
    lines = channels[tab];
  useEffect(() => {
    const box = log.current!;
    const bottom = () => {
      box.scrollTop = box.scrollHeight;
    };
    const watcher = new ResizeObserver(bottom);
    watcher.observe(box);
    const view = window.visualViewport;
    const resize = () =>
      document.documentElement.style.setProperty(
        "--chatHeight",
        (view?.height ?? innerHeight) + "px",
      );
    resize();
    view?.addEventListener("resize", resize);
    return () => {
      watcher.disconnect();
      view?.removeEventListener("resize", resize);
      document.documentElement.style.removeProperty("--chatHeight");
    };
  }, []);
  useEffect(() => {
    const box = log.current!;
    box.scrollTop = box.scrollHeight;
  }, [lines]);
  function add(m: Message) {
    set((old) => old.map((a, i) => (i === tab ? append(a, m) : a)));
  }
  useEffect(() => {
    let timer: number;
    function schedule() {
      timer = window.setTimeout(
        () => {
          const bank = queue.current ? replies : voices;
          if (queue.current) queue.current--;
          add({
            who: Math.floor(Math.random() * players.length),
            text: bank[Math.floor(Math.random() * bank.length)],
          });
          schedule();
        },
        8000 + Math.floor(Math.random() * 4001),
      );
    }
    schedule();
    return () => {
      clearTimeout(timer);
      queue.current = 0;
    };
  }, [tab]);
  function send(text: string, stamp?: number) {
    if (!text.trim()) return;
    add({ who: -1, text: text.trim(), stamp });
    queue.current = Math.min(100, queue.current + 1);
    P(false);
  }
  return (
    <section className="channels">
      {tab === 1 && (
        <div className="guildNotice">
          公會系統尚未正式開放，目前為模擬成員預覽頻道
        </div>
      )}
      <div className="conversation">
        <div ref={log} role="log" className="parchmentLog">
          {lines.map(({ who, text, stamp }, i) => {
            const own = who === -1,
              p = own
                ? { hero: u.hero, name: "我", rank: u.rank }
                : players[who],
              h = heroes[p.hero];
            const job = own ? active(u) : h.job;
            return (
              <div key={i} className="entry">
                <div className="miniPortrait">
                  <Art path={h.imageUrl}>
                    <Portrait priest={!!p.hero} />
                  </Art>
                </div>
                <div>
                  <small>
                    Rank {p.rank}　{p.name}{" "}
                    <Badge hero={p.hero} special={job !== h.job} />
                    {job}
                  </small>
                  {stamp === undefined ? (
                    <p>{text}</p>
                  ) : (
                    <Stamp index={stamp} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="channelTabs">
          {["全體", "公會"].map((t, i) => (
            <button
              key={t}
              aria-pressed={tab === i}
              onClick={() => {
                T(i);
                P(false);
                D("");
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      {panel && (
        <div className="stickerTray">
          {stickers.map((s, i) => (
            <button key={s} aria-label={s} onClick={() => send(s, i)}>
              <Stamp index={i} />
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
          D("");
        }}
      >
        <button type="button" aria-expanded={panel} onClick={() => P(!panel)}>
          {panel ? "關閉" : "貼圖"}
        </button>
        <input
          aria-label="聊天訊息"
          maxLength={200}
          value={draft}
          onChange={(e) => D(e.target.value)}
          placeholder="輸入訊息…"
        />
        <button disabled={!draft.trim()}>送出</button>
      </form>
    </section>
  );
}
