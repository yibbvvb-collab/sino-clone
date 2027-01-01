import { useState, type ReactNode } from "react";
import "./home.css";

const tabs = ["主頁", "物語", "裝備", "強化販售", "扭蛋", "選單", "聊天"];
const routes = [0, 2, 1, 7, 3, 8, 9];
function Emblem({ index }: { index: number }) {
  return (
    <svg
      viewBox="0 0 48 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      {
        [
          <path d="M5 39V22H3L10 8l7 14h-2v17m0-12h8V17h-3l8-12 8 12h-3v10h9V15l-5 6m-9-16V1l10 3-10 3M10 29v-5m17-3v-2m11 14v-3M3 39h41m-22 0v-6q4-6 8 0v6" />,
          <path d="M24 39Q15 33 3 36V9h4V5q10-1 17 5 7-6 17-5v4h4v27q-12-3-21 3V10M7 9v22q10 0 17 8 7-8 17-8V9M11 12l8 2m-8 3 8 2m-8 3 8 2m10-10 8-2m-8 7 8-2m-8 7 8-2" />,
          <path d="M5 4l38 9M43 4 5 13m19-4v6m-15-3v10l-5 6 7 5 5-6-7-5m30-10v10l5 6-7 5-5-6 7-5M16 21q8-13 16 0v9q-8-3-16 0zm3 0h10l-5 5zm5 8v8m-13 3 9-6 4 3 4-3 9 6" />,
          <path d="M5 9 24 3l19 6-4 17-15 14L9 26zM24 3v37M5 9l19 12L43 9M9 26l15-5 15 5M15 6l9 15 9-15M4 36l10-9m-9 5 5 5" />,
          <path d="M7 39 39 7m-5 1 8-4-3 9-4 1-5-5zM8 29l8 9M5 4l8 3 26 32M5 4l3 9 11 10m9 4 6 6m-4 3 9-9M22 3v8m-4-4h8M6 20v6m-3-3h6" />,
          <g>
            {[0, 1].map((i) => (
              <g
                key={i}
                transform={i ? "translate(33 28)" : "translate(14 14)"}
              >
                <circle r="9" />
                <circle r="4" />
                {Array.from({ length: 10 }, (_, j) => (
                  <path
                    key={j}
                    transform={"rotate(" + j * 36 + ")"}
                    strokeWidth="3"
                    d="M0 9v3"
                  />
                ))}
              </g>
            ))}
          </g>,
          <path
            d="M4 5h40v25H25L13 39l2-9H4zM14 17h1m8 0h1m8 0h1"
            strokeWidth="3"
          />,
        ][index]
      }
    </svg>
  );
}
export function BrassNav({
  page,
  open,
}: {
  page: number;
  open: (p: number) => void;
}) {
  return (
    <nav className="brassNav">
      {tabs.map((t, i) => (
        <button
          key={t}
          aria-current={
            routes[i] === page || (i === 5 && [4, 5, 6].includes(page))
              ? "page"
              : undefined
          }
          onClick={() => open(routes[i])}
        >
          <Emblem index={i} />
          <span>{t}</span>
        </button>
      ))}
    </nav>
  );
}
export function Pending({
  page,
  open,
}: {
  page: number;
  open: (p: number) => void;
}) {
  const i = routes.indexOf(page);
  return (
    <section className="pending">
      <div>
        <Emblem index={i} />
        <h2>{tabs[i]}</h2>古書庫整理中
      </div>
      {page === 8 &&
        ["背包", "通關記錄", "旅人手札"].map((t, j) => (
          <button key={t} onClick={() => open(j + 4)}>
            {t}
          </button>
        ))}
      <button onClick={() => open(0)}>返回主頁</button>
    </section>
  );
}
function Room() {
  return (
    <svg
      className="room"
      viewBox="0 0 400 660"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <pattern
          id="books"
          width="37"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path
            fill="#52402c"
            d="M0 0h37v4H0zm2 6h5v32H2zm7 4h6v28H9zm9-3h6v31h-6zm8 2 5-1 6 28-5 1z"
          />
        </pattern>
        <linearGradient id="stone">
          <stop stopColor="#594635" />
          <stop offset=".38" stopColor="#f2e1c1" />
          <stop offset="1" stopColor="#846f55" />
        </linearGradient>
      </defs>
      {[1, -1].map((k) => (
        <g
          key={k}
          transform={"translate(200 0) scale(" + k + " 1)"}
          stroke="#584738"
          fill="url(#stone)"
        >
          <path fill="url(#books)" d="M90 100h110v490H90z" />
          {[0, 33, 66].map((d) => (
            <g key={d} transform={"translate(" + d + " " + -d * 0.7 + ")"}>
              <path d="M0 123a139 139 0 0 1 139 139h-19A120 120 0 0 0 0 142z" />
              <path d="M120 265h19v301h-19zM112 253h36v7h-36zm3 8h30v6h-30zm-2 293h32v9h-32zM121 267v284m8-284v284m7-284v284" />
            </g>
          ))}
          {[0, 1, 2, 3].map((n) => (
            <path key={n} d={"M0 " + (565 + n * 24) + "h200v19H0z"} />
          ))}
        </g>
      ))}
    </svg>
  );
}
function Status({ u }: { u: Wallet }) {
  return (
    <div className="hud">
      <div className="wealth">
        <span>
          <svg viewBox="0 0 24 24">
            <path
              fill="#7d9e9a"
              d="M3 4l14 2 4 13-14-2zM3 4l9 7 9 8M7 17l5-6 5-5"
            />
          </svg>
          {u.gems.toLocaleString()}
        </span>
        <span>
          <svg viewBox="0 0 24 24">
            <circle cx="9" cy="10" r="7" />
            <circle cx="15" cy="15" r="7" />
            <circle cx="15" cy="15" r="4" />
          </svg>
          {u.gold.toLocaleString()}
        </span>
      </div>
      <div className="guild">公會未開放</div>
      <svg
        className="chains"
        viewBox="0 0 100 38"
        fill="none"
        stroke="#a4865b"
        strokeWidth="2"
      >
        {[-1, 1].map((k) => (
          <g key={k} transform={"rotate(" + k * 19 + " 50 19)"}>
            {Array.from({ length: 11 }, (_, i) => (
              <rect
                key={i}
                x={i * 10 - 6}
                y={16}
                width="12"
                height="6"
                rx="3"
              />
            ))}
          </g>
        ))}
        <path d="M43 16V9a7 7 0 0 1 14 0v7" strokeWidth="4" />
        <rect x="39" y="14" width="22" height="16" fill="#895933" />
        <path stroke="#3f291b" strokeWidth="4" d="M50 18v7" />
      </svg>
      <div className="vitals">
        <b>Rank {u.rank}</b>
        {["EXP", "AP"].map((t, i) => (
          <div key={t}>
            {t}
            <div>
              <span style={{ width: (i ? u.ap : u.exp / 10) + "%" }} />
              <small>{i ? u.ap + "/100" : u.exp + "/1000"}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function Relic({ i }: { i: number }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="#61442a"
      stroke="#edcf90"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden
    >
      {
        [
          <g>
            <path fill="#c0e2dd65" d="M31 14h18v11Q82 63 40 72Q-2 63 31 25z" />
            <path d="M28 12h24v6H28zM34 11V4h12v7M28 24h24" />
            <path
              fill="#26393e"
              d="M21 57q8-28 15-11Q50 14 58 51Q50 70 21 57Z"
            />
            <g fill="#9adbe1" stroke="#e8f6ed">
              <circle cx="32" cy="53" r="4" />
              <circle cx="49" cy="45" r="4" />
            </g>
            <path fill="none" d="M21 46l7-12" />
          </g>,
          <g transform="rotate(13 40 40)">
            <path d="M10 39Q8 11 24 11h36q12 1 11 28v26H10Z" />
            <path
              d="M11 44h60M20 12Q12 20 16 65M52 12q10 8 8 53M10 36h61M10 60h61"
              strokeWidth="4"
            />
            <path d="M33 35h15v16H33z" />
            <circle cx="40" cy="43" r="2" />
          </g>,
          <g stroke="#7c4a25">
            {[-1, 1].map((k) => (
              <g key={k} transform={"translate(40 0) scale(" + k + " 1)"}>
                <path fill="#502216" d="M0 23L38 16 34 67 0 69Z" />
                <path fill="#cf9f58" d="M0 21L35 14 31 63 0 66Z" />
                <path fill="#f9e5b8" d="M0 20Q9 7 33 14L29 59Q11 55 0 64Z" />
                <path
                  fill="none"
                  strokeWidth=".8"
                  d="M4 21Q12 13 29 17L26 55Q12 52 4 58ZM8 42l15-2M8 46l15-2M8 50l12-2M16 21l6 9-6 7-6-7zM9 30h14m-7-10v18"
                />
              </g>
            ))}
          </g>,
          <path
            fill="#c8ad7e"
            stroke="#624528"
            d="M10 23 54 9q14 0 11 11l-12 4 9 30 9-2q4 7-3 11L25 74Q15 66 19 57l-8-25q-4-5-1-9ZM11 33l42-9M19 58l42-10M23 37l24-7M25 43l25-7M27 49l14-4"
          />,
          <path
            d="M40 7 67 19Q68 55 40 72Q12 55 13 19ZM40 15V59M25 31H55"
            strokeWidth="4"
          />,
        ][i]
      }
    </svg>
  );
}
const promos = [
  ["進化怪奇", "武器強化開放中"],
  ["每日探索", "每日強化素材"],
  ["夢魘討伐", "挑戰枯冠王"],
  ["灰之書", "第一章開放中"],
  ["守夜人的援手", "共鬥免 AP"],
];
type Wallet = {
  rank: number;
  ap: number;
  exp: number;
  gems: number;
  gold: number;
};
export function Home({
  u,
  portrait,
  switchHero,
  sweep,
  story,
  task,
  gifts,
  claim,
}: {
  u: Wallet;
  portrait: ReactNode;
  switchHero: () => void;
  sweep: () => void;
  story: (m: string) => void;
  task: () => void;
  gifts: number;
  claim: () => void;
}) {
  const [slide, set] = useState(0);
  return (
    <section className="atrium">
      <Room />
      <div className="figure">{portrait}</div>
      <Status u={u} />
      <button className="change" onClick={switchHero}>
        切換角色
      </button>
      <div className="rail">
        <button onClick={sweep}>
          <Relic i={0} />
          掃除
        </button>
        <button
          aria-label={"領取寶箱，剩餘 " + gifts}
          disabled={!gifts}
          onClick={claim}
        >
          <Relic i={1} />
          <em>{gifts}</em>
        </button>
        <button className="tome" onClick={() => story("")}>
          <Relic i={2} />
          物語
        </button>
        <div>
          <button onClick={() => story("活動")}>
            <Relic i={3} />
            活動
          </button>
          <button onClick={task}>
            <Relic i={4} />
            任務<em>1</em>
          </button>
        </div>
      </div>
      <div className="promos">
        <button
          onClick={() => story(["活動", "活動", "活動", "故事", "共鬥"][slide])}
        >
          <span>
            {promos[slide][0]}
            <small>{promos[slide][1]}</small>
          </span>
          <Emblem index={[3, 5, 4, 1, 2][slide]} />
        </button>
        <div>
          {promos.map(([label], i) => (
            <button
              key={i}
              aria-label={label}
              aria-pressed={i === slide}
              onClick={() => set(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
