import Image from "next/image";
import { cn } from "@/lib/cn";

/** The generated mood stills in public/media (scripts/build-media.ts). */
export type BackdropName = "shop" | "sell" | "prices" | "marketplace";

/**
 * A dim, full-bleed still behind a page's opening. It fades into the velvet at
 * the bottom and toward the text side, so headings keep their contrast.
 * Decorative (empty alt, hidden from assistive tech): mood, never a product for sale.
 * Place it inside a `relative isolate` parent.
 */
export function Backdrop({ name, flip = false, className }: { name: BackdropName; flip?: boolean; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] overflow-hidden [mask-image:linear-gradient(to_bottom,black_50%,transparent)] sm:h-[40rem]",
        className,
      )}
    >
      <Image
        src={`/media/${name}.webp`}
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className={cn("object-cover opacity-60", flip && "-scale-x-100")}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(23_16_31/0.45),rgb(23_16_31/0.92))] lg:bg-[linear-gradient(90deg,var(--color-bg)_0%,rgb(23_16_31/0.86)_38%,rgb(23_16_31/0.55)_100%)]" />
    </div>
  );
}
