import { floraDefs, floraMarkup } from "@/lib/flora";

type Corner = "tl" | "tr" | "bl" | "br";

const SEEDS: Record<Corner | "portrait", number> = { tl: 11, tr: 29, bl: 47, br: 83, portrait: 5 };

/** Watercolor floral cluster placed in a corner (or around a portrait). */
export function Flora({
  at,
  seed = 0,
  small = false,
  speed,
  className = "",
}: {
  at: Corner | "portrait";
  seed?: number;
  small?: boolean;
  /** parallax factor; positive moves down with scroll */
  speed?: number;
  className?: string;
}) {
  const kind = at === "portrait" ? "portrait" : "corner";
  const cls = [
    "flora",
    at === "portrait" ? "flora--portrait" : `flora--${at}`,
    small && "flora--sm",
    speed !== undefined && "parallax",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={cls} data-speed={speed} aria-hidden="true">
      <svg viewBox="0 0 400 400" dangerouslySetInnerHTML={{ __html: floraMarkup(kind, SEEDS[at] + seed) }} />
    </div>
  );
}

/** Gradients and filters used by every <Flora/>; render once per page. */
export function FloraDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs dangerouslySetInnerHTML={{ __html: floraDefs }} />
    </svg>
  );
}

export function GoldLines({ at, count = 3 }: { at: "tr" | "bl"; count?: number }) {
  const paths =
    at === "tr"
      ? ["M40 0 L200 190", "M110 0 L200 110", "M150 0 L200 260"]
      : ["M0 110 L160 300", "M0 190 L90 300", "M0 40 L50 300"];
  return (
    <svg className={`gold-lines gold-lines--${at}`} viewBox="0 0 200 300" aria-hidden="true">
      {paths.slice(0, count).map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
