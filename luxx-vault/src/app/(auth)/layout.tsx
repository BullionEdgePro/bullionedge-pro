import Image from "next/image";
import Link from "next/link";
import { Lockup } from "@/components/brand/logo";
import { RotatingLines } from "@/components/site/rotating-lines";
import { brand } from "@/config/brand";
import { LUXURY_LINES } from "@/content/lines";

/** Split screen: a velvet brand panel with a single diamond (generated, public/media), form on the right. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <div className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <aside className="surface-velvet relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
          <Image src="/media/sign-in.webp" alt="" fill sizes="45vw" loading="eager" className="object-cover object-[50%_40%]" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(23_16_31/0.7)_0%,transparent_28%,transparent_55%,rgb(23_16_31/0.95)_88%)]"
          />
          <Link href="/" className="relative w-fit rounded-md">
            <Lockup className="text-lg" emblemClassName="size-10" />
          </Link>
          <div className="relative mt-auto flex flex-col items-center pb-6 text-center">
            <RotatingLines lines={LUXURY_LINES} className="min-h-[3.5em] max-w-sm font-display text-2xl leading-snug text-gold" />
          </div>
          <p className="relative text-xs text-muted">
            {brand.publicName} · {brand.location.city}, {brand.location.country}
          </p>
        </aside>

        <main className="flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <Link href="/" className="rounded-md lg:invisible">
              <Lockup className="text-base" emblemClassName="size-9" tagline={false} />
            </Link>
          </div>
          <div className="surface-velvet mx-5 mb-2 rounded-xl px-5 py-4 text-center lg:hidden">
            <RotatingLines lines={LUXURY_LINES} className="min-h-[1.6em] font-display text-base text-gold" />
          </div>
          <div className="flex flex-1 items-start justify-center px-5 pt-6 pb-16 sm:px-8 lg:items-center lg:pt-0">
            <div className="w-full max-w-md">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
