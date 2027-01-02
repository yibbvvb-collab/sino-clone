import { CharacterSprite } from "../components/CharacterSprite";
import { useEffect, useRef, useState } from "react";
import { Ghost } from "lucide-react";
type Point = { x: number; y: number };
type Doll = Point & { id: number };
export function CleaningGame({
  hero,
  finish,
  leave,
}: {
  hero: { imageUrl: string; name: string };
  finish: (n: number) => void;
  leave: () => void;
}) {
  const [left, L] = useState(200),
    [dolls, D] = useState<Doll[]>([]),
    [kills, K] = useState(0),
    [power, P] = useState(0),
    [trail, T] = useState<Point[]>([]);
  const field = useRef<HTMLDivElement>(null),
    list = useRef<Doll[]>([]),
    score = useRef(0),
    done = useRef(false),
    prev = useRef<Point | null>(null);
  useEffect(() => {
    const end = Date.now() + 20000;
    let seq = 0;
    const id = setInterval(() => {
      const t = Math.max(0, Math.ceil((end - Date.now()) / 100));
      L(t);
      if (!t) {
        clearInterval(id);
        done.current = true;
        finish(score.current);
        return;
      }
      const { clientWidth: w, clientHeight: h } = field.current!;
      const a = list.current.map((d) => ({
        ...d,
        x: d.x + (w / 2 - d.x) * 0.018,
        y: d.y + (h / 2 - d.y) * 0.018,
      }));
      if (a.length < 24 && t % 2 === 0) {
        const side = seq % 4;
        a.push({
          id: seq++,
          x: side < 2 ? 24 + side * (w - 48) : 24 + Math.random() * (w - 48),
          y:
            side >= 2
              ? 24 + (side - 2) * (h - 48)
              : 24 + Math.random() * (h - 48),
        });
      }
      D((list.current = a));
    }, 100);
    return () => clearInterval(id);
  }, []);
  function cut(test: (d: Doll) => boolean, burst = false) {
    if (done.current) return;
    const a = list.current.filter((d) => !test(d)),
      n = list.current.length - a.length;
    D((list.current = a));
    K((score.current += n));
    P((p) => (burst ? 0 : Math.min(10, p + n)));
  }
  function move(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = e.currentTarget.getBoundingClientRect(),
      b = { x: e.clientX - r.left, y: e.clientY - r.top },
      a = prev.current ?? b;
    const x = b.x - a.x,
      y = b.y - a.y;
    cut((d) => {
      const t = Math.max(
        0,
        Math.min(1, ((d.x - a.x) * x + (d.y - a.y) * y) / (x * x + y * y || 1)),
      );
      return Math.hypot(d.x - a.x - x * t, d.y - a.y - y * t) < 32;
    });
    prev.current = b;
    T((old) => [...old.slice(-7), b]);
  }
  const prize = reward(kills);
  return (
    <section className="clean">
      <h2>淨化 · {(left / 10).toFixed(1)}s</h2>
      <b>{kills} Combo</b>
      <div
        className="swipe"
        ref={field}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          prev.current = null;
          T([]);
          move(e);
        }}
        onPointerMove={move}
        onLostPointerCapture={() => {
          prev.current = null;
          T([]);
        }}
      >
        <div className="cleanPlayer">
          <CharacterSprite
            variant="chibi"
            characterId={hero.imageUrl}
            name={hero.name}
          />
        </div>
        {dolls.map((d) => (
          <Ghost
            key={d.id}
            style={{
              left: d.x,
              top: d.y,
              fill: d.id % 2 ? "#78302a" : "#354f66",
            }}
          />
        ))}
        <svg className="slash">
          <polyline
            fill="none"
            stroke="#fff0bc"
            strokeWidth="5"
            points={trail.map((p) => p.x + "," + p.y).join(" ")}
          />
        </svg>
      </div>
      <div className="flex justify-between">
        <button disabled={power < 10} onClick={() => cut(() => true, true)}>
          必殺技 {power}/10
          <progress max={10} value={power} />
        </button>
        <button onClick={leave}>放棄</button>
      </div>
      {!left && (
        <aside className="justify-center">
          <h2>淨化完成</h2>EXP +{prize.exp} · AP +{prize.ap}（上限 100） · Gold
          +{prize.gold}
          <button onClick={leave}>結束</button>
        </aside>
      )}
    </section>
  );
}
export function reward(n: number) {
  return {
    exp: 200 + Math.min(n * 5, 200),
    ap: 10 + Math.min(Math.floor(n / 4), 10),
    gold: 300 + Math.min(n * 12, 500),
  };
}
