import { useEffect, useState, type ReactNode } from "react";
const base = import.meta.env.BASE_URL;
const assetRoot = base + "assets/";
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
          assetRoot +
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
  const listed: string[] = [],
    direct: string[] = [];
  for (const ext of formats) {
    const file = stem + "." + ext;
    const url = files?.get(file.toLowerCase());
    if (url) listed.push(url);
    // A stale Pages manifest must not hide an uploaded character.
    else if (!files || path.startsWith("characters/"))
      direct.push(assetRoot + file);
  }
  return [...listed, ...direct];
}
type ArtProps = { path: string; alt?: string; children: ReactNode };
export function Art(props: ArtProps) {
  return <Artwork key={props.path} {...props} />;
}
function Artwork({ path, children, alt = "" }: ArtProps) {
  const [urls, set] = useState<string[] | null>(null);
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
  if (!urls && alt) return null;
  const src = urls?.[0];
  return src ? (
    <img
      key={src}
      alt={alt}
      src={src}
      onError={() => set((list) => (list?.[0] === src ? list.slice(1) : list))}
    />
  ) : (
    children
  );
}

export function CharacterImage({
  hero,
}: {
  hero: { imageUrl: string; name: string };
}) {
  return (
    <Art path={hero.imageUrl} alt={hero.name}>
      <span className="missingCharacter">缺少角色圖</span>
    </Art>
  );
}
