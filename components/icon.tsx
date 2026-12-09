import { ICONS, type IconName } from "@/lib/icons";

export type { IconName };

/** Phosphor icon (regular, or fill for status), sized by font-size via .ic. */
export function Icon({ name, weight = "regular" }: { name: IconName; weight?: "regular" | "fill" }) {
  const set = ICONS[name] as { regular: string; fill?: string };
  return (
    <svg viewBox="0 0 256 256" className="ic" aria-hidden="true" focusable="false">
      <path d={weight === "fill" && set.fill ? set.fill : set.regular} />
    </svg>
  );
}
