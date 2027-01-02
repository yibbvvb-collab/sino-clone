import { useState } from "react";
import { Feather, Sword } from "lucide-react";
import {
  characterIdFromPath,
  getChibiCandidates,
  getPortraitCandidates,
} from "../utils/characterAssets";
import "./sprites.css";

type Props = {
  characterId: string;
  variant: "portrait" | "chibi";
  name?: string;
};
export function CharacterSprite(props: Props) {
  return <Sprite key={props.variant + "-" + props.characterId} {...props} />;
}
function Sprite({ characterId, variant, name }: Props) {
  const [candidateIndex, advance] = useState(0);
  const [loaded, show] = useState(false);
  const id = characterIdFromPath(characterId);
  const candidates =
    variant === "chibi" ? getChibiCandidates(id) : getPortraitCandidates(id);
  const src = candidates[candidateIndex];
  if (!src) {
    const Icon = id === "cinderella" ? Feather : Sword;
    return (
      <span
        className="spriteBadge"
        role="img"
        aria-label={(name ?? id) + " 職業徽章"}
      >
        <Icon strokeWidth={1.5} />
      </span>
    );
  }
  const fallback = variant === "chibi" && src.includes("/assets/characters/");
  return (
    <img
      key={src}
      className={
        "characterSprite sprite-" +
        variant +
        (fallback ? " is-fallback-portrait" : "")
      }
      alt={name ?? id}
      draggable={false}
      decoding="async"
      src={src}
      style={{ visibility: loaded ? "visible" : "hidden" }}
      onLoad={() => show(true)}
      onError={() =>
        advance((i) =>
          i === candidateIndex ? Math.min(i + 1, candidates.length) : i,
        )
      }
    />
  );
}
