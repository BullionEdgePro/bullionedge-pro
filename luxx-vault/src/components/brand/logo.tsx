import { useId, type SVGProps } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { emblemMarkup, type EmblemDetail } from "./logo-svg";

interface EmblemProps extends Omit<SVGProps<SVGSVGElement>, "dangerouslySetInnerHTML"> {
  /** full = faithful logo, simple = favicon-size, mono = one colour (currentColor). */
  detail?: EmblemDetail;
  frame?: "flat" | "foil";
  /** The ring draws itself in and the stone catches the light (off under reduced motion). */
  animate?: boolean;
  title?: string;
}

/** The Orvane emblem, "The Solitaire": a gold ring with one diamond set on top. */
export function Emblem({ detail = "full", frame = "flat", animate = false, title = "Orvane", className, ...props }: EmblemProps) {
  const id = `lx${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const decorative = title === "";
  return (
    <svg
      viewBox="0 0 200 200"
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : title}
      className={cn(animate && "lx-animate", className)}
      // Static, build-time artwork from our own generator (no user input).
      dangerouslySetInnerHTML={{ __html: emblemMarkup({ id, detail, frame, animate }) }}
      {...props}
    />
  );
}

/** Emblem + wordmark: ORVANE over GOLDS & DIAMONDS, side by side (horizontal) or stacked. */
export function Lockup({
  layout = "horizontal",
  className,
  emblemClassName,
  tagline = true,
  animate = false,
}: {
  layout?: "horizontal" | "stacked";
  className?: string;
  emblemClassName?: string;
  tagline?: boolean;
  animate?: boolean;
}) {
  const stacked = layout === "stacked";
  return (
    <span className={cn("inline-flex items-center", stacked ? "flex-col gap-3 text-center" : "gap-2.5", className)}>
      <Emblem animate={animate} title="" className={cn(stacked ? "size-40" : "size-10", emblemClassName)} />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display font-semibold tracking-[0.32em] text-gold-large uppercase", stacked ? "mr-[-0.32em] text-4xl" : "text-[1.2em]")}>Orvane</span>
        {tagline && (
          <span className={cn("font-display tracking-[0.42em] text-gold-large/85 uppercase", stacked ? "mt-2 mr-[-0.42em] text-[0.7rem]" : "mt-1 text-[0.42em]")}>
            {brand.logoTagline}
          </span>
        )}
      </span>
    </span>
  );
}
