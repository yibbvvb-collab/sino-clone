import { useEffect, useState, type ReactNode } from "react";
const base = import.meta.env.BASE_URL;
const formats = ["png", "jpg", "jpeg", "webp"];
type Index = Map<string, string>;
let pending: Promise<Index | null> | undefined;
window.addEventListener("pageshow", (event) => {
  if (event.persisted) pending = undefined;
});

// Keep the asset list independent of cached application bundles.
function index() {
  return (pending ??= fetch(base + "artwork.json", { cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) throw new Error("Artwork index unavailable");
      const files: Record<string, string> = await response.json();
      const result: Index = new Map();
      for (const [file, hash] of Object.entries(files)) {
        const url =
          base +
          "assets/" +
          file.split("/").map(encodeURIComponent).join("/") +
          "?v=" +
          encodeURIComponent(hash);
        result.set(file.toLowerCase(), url);
      }
      return result;
    })
    .catch(() => {
      pending = undefined;
      return null;
    }));
}
function candidates(path: string, files: Index | null) {
  const stem = path.replace(/\.(png|jpe?g|webp)$/i, "");
  return formats.flatMap((ext) => {
    const file = stem + "." + ext;
    if (!files) return [base + "assets/" + file];
    const url = files.get(file.toLowerCase());
    return url ? [url] : [];
  });
}
type ArtProps = { path: string; children: ReactNode };
export function Art(props: ArtProps) {
  return <Artwork key={props.path} {...props} />;
}
function Artwork({ path, children }: ArtProps) {
  const [urls, set] = useState<string[]>([]);
  useEffect(() => {
    let mounted = true;
    function refresh() {
      index().then((files) => {
        if (mounted) set(candidates(path, files));
      });
    }
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      mounted = false;
      window.removeEventListener("online", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [path]);
  const src = urls[0];
  return src ? (
    <img
      key={src}
      alt=""
      src={src}
      onError={() => set((list) => (list[0] === src ? list.slice(1) : list))}
    />
  ) : (
    children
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
