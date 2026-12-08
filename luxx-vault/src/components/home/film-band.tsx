"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { brand } from "@/config/brand";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const POSTER = "/media/home-film-poster.webp";

/**
 * The home page's film: a quiet, muted loop of a diamond solitaire beside a fine-gold bar
 * (generated with Google Flow; scripts/build-media.ts). It plays only while on screen,
 * never under reduced motion or Save-Data (the still shows instead), and phones get the 720p cut.
 */
export function FilmBand() {
  const reduce = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v || reduce) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  return (
    // Phones: the film as a 16:9 block with the words beneath it. Desktop: the band takes the film's own
    // shape and the words sit on the velvet under the ring and the bar, never across the diamond.
    <section
      aria-labelledby="film-title"
      className="relative isolate overflow-hidden border-y border-line lg:aspect-video lg:max-h-[56rem] lg:min-h-[36rem]"
    >
      <div className="relative aspect-video w-full lg:absolute lg:inset-0 lg:aspect-auto">
        {reduce ? (
          <Image src={POSTER} alt="" fill sizes="100vw" className="object-cover" />
        ) : (
          <video
            ref={video}
            aria-hidden
            muted
            loop
            playsInline
            preload="metadata"
            poster={POSTER}
            className="absolute inset-0 size-full object-cover"
          >
            <source src="/media/home-film-720.mp4" type="video/mp4" media="(max-width: 767px)" />
            <source src="/media/home-film-1080.mp4" type="video/mp4" />
          </video>
        )}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,var(--color-bg)_100%)] lg:bg-[linear-gradient(180deg,transparent_0%,transparent_50%,rgb(23_16_31/0.75)_72%,rgb(23_16_31/0.96)_100%)]"
        />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 pt-6 pb-14 sm:px-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:pb-16">
        <p className="font-display text-xs tracking-[0.32em] text-champagne uppercase">
          {brand.siteName} · {brand.location.city}
        </p>
        <h2 id="film-title" className="mt-4 max-w-2xl text-3xl text-pearl sm:text-5xl">
          {brand.tagline.en}
        </h2>
        <p className="measure mt-4 text-base text-pearl/80 sm:text-lg">
          Every karat priced on Dubai&rsquo;s daily rate. Every piece weighed and tested in front of you.
        </p>
        <p className="mt-6 text-xs text-muted">Illustrative film, not a piece for sale.</p>
      </div>
    </section>
  );
}
