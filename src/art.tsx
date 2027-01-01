declare const __artFiles__: string[];
const files = new Set(__artFiles__);
import { useState, type ReactNode } from "react";
export function Art({ path, children }: { path: string; children: ReactNode }) {
  const [failed, set] = useState("");
  return !files.has(path) || failed === path ? (
    children
  ) : (
    <img
      key={path}
      alt=""
      src={import.meta.env.BASE_URL + "assets/" + path}
      onError={() => set(path)}
    />
  );
}
export function Portrait({ priest }: { priest: boolean }) {
  const color = priest ? "#8496a1" : "#922c30";
  return (
    <svg viewBox="0 0 360 460" aria-hidden>
      <defs>
        <linearGradient id="cloth" x2=".7" y2=".8">
          <stop stopColor="#686272" />
          <stop offset=".45" stopColor="#242335" />
          <stop offset="1" stopColor="#070711" />
        </linearGradient>
        <linearGradient id="silver" x2=".2" y2="1">
          <stop stopColor="#fff8db" />
          <stop offset=".45" stopColor="#aaa2ab" />
          <stop offset="1" stopColor="#292637" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#cda362">
        {[124, 130, 147].map((r) => (
          <circle key={r} cx="180" cy="177" r={r} />
        ))}
        {Array.from({ length: 36 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 10 + " 180 177)"}
            d="M175 46L180 20 185 46 180 52Z"
          />
        ))}
      </g>
      <path
        fill="url(#cloth)"
        stroke="#ac8858"
        strokeWidth="3"
        d="M0 460Q75 340 65 193Q55 108 180 47Q305 108 295 193Q285 340 360 460"
      />
      <path
        fill="#090710"
        d="M48 460Q120 290 81 220Q75 125 180 76Q285 125 279 220Q240 290 312 460"
      />
      <path
        fill="#ead2c2"
        d="M112 166Q118 242 180 269Q242 242 248 166L180 104Z"
      />
      {[-1, 1].map((k) => (
        <g key={k} transform={"translate(180) scale(" + k + " 1)"}>
          <path
            fill="url(#silver)"
            d="M-14 113Q110 88 80 238Q70 304 128 353Q66 335 52 258L70 323Q38 295 52 193L24 170 38 194Q-20 150 -14 113"
          />
          <path fill="#28182a" d="M12 205L56 189 45 205 26 211Z" />
          <circle cx="34" cy="202" r="6" fill={color} />
          <circle cx="32" cy="200" r="2" fill="white" />
          <path
            fill="url(#cloth)"
            stroke="#b49464"
            d="M0 316L43 265 128 311 178 458H0M0 328L77 302 48 350 87 340 0 438"
          />
          <path
            stroke="#ebca88"
            fill="none"
            d="M0 346Q58 395 103 311M0 358Q58 407 103 311M0 124L53 99 20 136 0 146"
          />
          <path fill="#e7ca87" d="M52 211L59 237 52 251 46 237Z" />
        </g>
      ))}
      <path stroke="#a46768" d="M171 240Q180 237 189 240" />
      <path
        fill={color}
        stroke="#e9c17d"
        strokeWidth="3"
        d="M180 96L190 120 180 144 170 120ZM180 301L197 333 180 370 163 333Z"
      />
    </svg>
  );
}
