import { useState } from "react";
export function MonologueOverlay({
  lines,
  back,
  done,
}: {
  lines: string[];
  back: () => void;
  done: () => void;
}) {
  const [n, N] = useState(0);
  return (
    <section className="mono">
      <div className="flex justify-between">
        <button onClick={back}>‹ 返回</button>
        <button onClick={done}>SKIP &gt;</button>
      </div>
      <button
        className="flex-1"
        onClick={() => (n === lines.length - 1 ? done() : N(n + 1))}
      >
        <span>{["漆黑", "殺戮", "願望", "代價"][n % 4]}</span>
        <p key={n}>{lines[n]}</p>
        <small>
          ◇　{n + 1} / {lines.length}　◇
        </small>
      </button>
    </section>
  );
}
