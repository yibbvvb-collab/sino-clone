import { useEffect, useState } from "react";
import { Art } from "../art";
export function Library() {
  return (
    <svg
      className="library"
      viewBox="0 0 400 840"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <pattern
          id="shelf"
          width="40"
          height="43"
          patternUnits="userSpaceOnUse"
        >
          <path
            fill="currentColor"
            d="M0 0H40V4H0zM1 5h6v36H1zm9 0h4v30h-4zm6 0h9v34h-9zm11 0h5l6 33-5 1z"
          />
        </pattern>
      </defs>
      {[1, -1].map((k) => (
        <g
          key={k}
          transform={"translate(200) scale(" + k + " 1)"}
          stroke="currentColor"
          fill="none"
        >
          <path fill="url(#shelf)" d="M96 0H200V840H136V540H96Z" />
          {[0, 8, 19, 37, 46, 80].map((d) => (
            <path
              key={d}
              transform={"translate(" + d + " " + -2 * d + ")"}
              strokeWidth={d % 2 ? 3 : 1}
              d="M0 428Q103 336 103 186V0M0 790Q120 660 120 450V0"
            />
          ))}
          {[100, 125, 184, 193].map((d) => (
            <path key={d} strokeWidth="5" d={"M" + d + " 0v840"} />
          ))}
          <path d="M50 0V180l-6 24 6 24 6-24-6-24M78 0V290l-5 18 5 18 5-18-5-18" />
        </g>
      ))}
    </svg>
  );
}
export function TitleScreen({ enter }: { enter: () => void }) {
  const [turn, T] = useState(false);
  useEffect(() => {
    if (turn) {
      const id = setTimeout(enter, 600);
      return () => clearTimeout(id);
    }
  }, [turn, enter]);
  return (
    <button className={"cover " + (turn ? "turn" : "")} onClick={() => T(true)}>
      <Art path="title-bg.png">
        <Library />
      </Art>
      <svg className="rose" viewBox="0 0 240 240" aria-hidden>
        {[91, 96, 114].map((r) => (
          <circle
            key={r}
            cx="120"
            cy="120"
            r={r}
            stroke="#8c6528"
            fill="none"
          />
        ))}
        {Array.from({ length: 24 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + 15 * i + " 120 120)"}
            d="M120 0l5 20-5 12-5-12Z"
            fill="#8c6528"
          />
        ))}
        {[1, 0.72, 0.44, 0.22].map((s, j) =>
          [0, 1, 2, 3, 4].map((i) => (
            <path
              key={j * 5 + i}
              transform={
                "translate(120 120) rotate(" +
                (72 * i + j * 37) +
                ") scale(" +
                s +
                ")"
              }
              fill={i % 2 ? "#65171c" : "#4a1414"}
              stroke="#ce9562"
              strokeWidth="2"
              d="M-40-23Q-67-92-12-78Q34-97 51-46Q13-66-8-18Q-21 4 0 18Q-42 3-40-23Z"
            />
          )),
        )}
      </svg>
      <h1>灰燼聖約</h1>
      <span>SINoALICE STYLE</span>
      <b>- TAP TO START -</b>
    </button>
  );
}
