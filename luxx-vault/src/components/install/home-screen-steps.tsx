import Link from "next/link";
import { Fragment } from "react";
import { Apple, Smartphone } from "lucide-react";

const PHONES = [
  {
    icon: Apple,
    label: "iPhone and iPad",
    title: "Add it from Safari",
    steps: [
      <Fragment key="s1">
        Open this page in <span className="font-semibold">Safari</span>.
      </Fragment>,
      <Fragment key="s2">
        Tap <span className="font-semibold">Share</span> (the square with an arrow).
      </Fragment>,
      <Fragment key="s3">
        Choose <span className="font-semibold">Add to Home Screen</span>, then tap <span className="font-semibold">Add</span>.
      </Fragment>,
    ],
  },
  {
    icon: Smartphone,
    label: "Android",
    title: "Add it from Chrome",
    steps: [
      <Fragment key="s4">
        Open this page in <span className="font-semibold">Chrome</span>.
      </Fragment>,
      <Fragment key="s5">
        Tap the <span className="font-semibold">⋮</span> menu at the top right.
      </Fragment>,
      <Fragment key="s6">
        Tap <span className="font-semibold">Install app</span> (some phones say <span className="font-semibold">Add to Home screen</span>), then
        confirm.
      </Fragment>,
    ],
  },
];

/**
 * Add to Home Screen, the only way onto a phone: the site itself, saved as an
 * icon that opens full screen. No app file, no app store.
 */
export function HomeScreenSteps() {
  return (
    <section id="add" aria-labelledby="add-title" className="grid scroll-mt-44 gap-6">
      <h2 id="add-title" className="text-2xl sm:text-3xl">
        Add Orvane to your home screen
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        {PHONES.map((p, i) => (
          <div
            key={p.label}
            className={
              i === 0
                ? "grid content-start gap-4 rounded-3xl border border-champagne/30 bg-[radial-gradient(120%_80%_at_0%_0%,rgb(214_178_110/0.16),transparent_60%)] p-6 sm:p-8"
                : "grid content-start gap-4 rounded-3xl border border-line bg-surface p-6 sm:p-8"
            }
          >
            <p className="flex items-center gap-2 text-sm font-semibold text-champagne">
              <p.icon className="size-4" aria-hidden /> {p.label}
            </p>
            <p className="font-display text-2xl text-fg">{p.title}</p>
            <ol className="grid gap-3">
              {p.steps.map((s, n) => (
                <li key={n} className="flex gap-3 text-sm">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-champagne/50 font-display text-sm text-champagne tabular">
                    {n + 1}
                  </span>
                  <span className="pt-1">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted">
        Orvane then sits on your home screen and opens full screen, like an app, and it is always the latest version.{" "}
        <Link href="#how" className="font-semibold text-gold hover:text-champagne">
          See the steps with pictures
        </Link>
      </p>
    </section>
  );
}
