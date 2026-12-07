import "server-only";
import { after } from "next/server";
import { METALS, type Metal } from "@/config/catalog";
import { CURRENCY } from "@/config/currency";
import { STALE_AFTER_MS, isMetalsMarketClosed, type Market, type MetalPrice } from "@/lib/market";
import { DUBAI_RATE_SOURCE, DUBAI_RATE_URL, estimateGoldRates, type DubaiKarat, type GoldRates } from "@/lib/gold-rates";
import { aedPerGram } from "@/lib/pricing";
import { db } from "../db";
import { env } from "../env";
import { fetchDubaiRates, saneAgainstSpot } from "./dubai";
import { goldApiSpot, metalsDevSpot, type MetalQuote } from "./sources";

/**
 * The live price engine (brief §10).
 *
 * Reads the latest snapshot per metal from the database and, when it is older
 * than a minute, asks the sources again. There is no always-on timer: traffic
 * (and the daily cron) drives refreshes, which suits serverless hosting. A
 * price that can't be refreshed is still shown, but the market is marked
 * `delayed` so the UI never presents an old number as live.
 */

const FRESH_MS = 60_000;
/** A move larger than this within two hours is treated as a bad feed and ignored. */
const MAX_JUMP = 0.08;
/** The dirham is pegged to the dollar, so there is no exchange-rate feed to fail. */
const FX_SOURCE = `USD peg ${CURRENCY.usdPeg}`;

const METAL_KEYS = METALS.map((m) => m.value);

/** Dubai publishes its card a few times a day; we read it at most every 10 minutes. */
const GOLD_RATE_FRESH_MS = 10 * 60_000;
/** After a failed read, wait this long before asking the Dubai source again. */
const GOLD_RATE_RETRY_MS = 2 * 60_000;
/** The last good card is shown for up to two hours; after that, a labelled estimate from spot. */
const GOLD_RATE_ESTIMATE_AFTER_MS = 2 * 3600_000;
const ESTIMATE_SOURCE = "Estimate from the world gold price";

type GoldRateRow = NonNullable<Awaited<ReturnType<typeof db.goldRateSnapshot.findFirst>>>;

const toRow = (r: Record<DubaiKarat, number>) => ({ k24: r[24], k22: r[22], k21: r[21], k18: r[18], k14: r[14] });
const fromRow = (r: GoldRateRow): Record<DubaiKarat, number> => ({
  24: Number(r.k24),
  22: Number(r.k22),
  21: Number(r.k21),
  18: Number(r.k18),
  14: Number(r.k14),
});

let lastDubaiAttempt = 0;

/** Reads Dubai's card when ours is over 10 minutes old; falls back to a labelled estimate after 2 hours without one. */
async function refreshGoldRates(spotUsdPerOz: number, notes: string[]): Promise<void> {
  const latest = await db.goldRateSnapshot.findFirst({ orderBy: { createdAt: "desc" } });
  if (latest && Date.now() - latest.createdAt.getTime() < GOLD_RATE_FRESH_MS) return;
  if (Date.now() - lastDubaiAttempt < GOLD_RATE_RETRY_MS) return;
  lastDubaiAttempt = Date.now();
  try {
    const card = await fetchDubaiRates();
    if (!saneAgainstSpot(card.perGram, spotUsdPerOz)) throw new Error("its 24K rate is more than 5% from spot");
    await db.goldRateSnapshot.create({
      data: { ...toRow(card.perGram), estimated: false, source: DUBAI_RATE_SOURCE, sourceUpdated: card.sourceUpdated, spotUsdPerOz },
    });
    return;
  } catch (err) {
    notes.push(`Dubai gold rates unavailable (${err instanceof Error ? err.message : "unknown error"}).`);
  }
  const lastGood = await db.goldRateSnapshot.findFirst({ where: { estimated: false }, orderBy: { createdAt: "desc" } });
  if (lastGood && Date.now() - lastGood.createdAt.getTime() < GOLD_RATE_ESTIMATE_AFTER_MS) return;
  const estimate = estimateGoldRates(
    spotUsdPerOz,
    lastGood ? { perGram: fromRow(lastGood), spotUsdPerOz: Number(lastGood.spotUsdPerOz) } : undefined,
  );
  await db.goldRateSnapshot.create({ data: { ...toRow(estimate), estimated: true, source: ESTIMATE_SOURCE, spotUsdPerOz } });
}

function goldRatesFrom(row: GoldRateRow | null): GoldRates | null {
  if (!row) return null;
  return {
    perGram: fromRow(row),
    estimated: row.estimated,
    source: row.source,
    sourceUrl: DUBAI_RATE_URL,
    checkedAt: row.createdAt.toISOString(),
    sourceUpdated: row.sourceUpdated,
  };
}

async function latestSnapshots() {
  return Promise.all(
    METAL_KEYS.map((metal) => db.priceSnapshot.findFirst({ where: { metal }, orderBy: { createdAt: "desc" } })),
  );
}

let inflight: Promise<string[]> | null = null;

/** Refresh once per process at a time; concurrent callers share the same attempt. */
function refreshOnce(): Promise<string[]> {
  inflight ??= refresh().finally(() => {
    inflight = null;
  });
  return inflight;
}

async function refresh(): Promise<string[]> {
  const previous = await latestSnapshots();
  const byMetal = new Map(previous.flatMap((s) => (s ? [[s.metal, s] as const] : [])));
  const notes: string[] = [];

  const spot = await Promise.allSettled(METAL_KEYS.map((m) => goldApiSpot(m)));

  const quotes = new Map<Metal, MetalQuote>();
  spot.forEach((r, i) => {
    if (r.status === "fulfilled") quotes.set(METAL_KEYS[i]!, r.value);
  });

  const missing = METAL_KEYS.filter((m) => !quotes.has(m));
  const key = env().METALS_DEV_API_KEY;
  if (missing.length && key) {
    try {
      for (const q of await metalsDevSpot(key)) if (missing.includes(q.metal)) quotes.set(q.metal, q);
      notes.push(`Failover to metals.dev for ${missing.join(", ")}.`);
    } catch {
      notes.push("Backup price source unavailable.");
    }
  }

  const rows = [];
  for (const [metal, q] of quotes) {
    const last = byMetal.get(metal);
    if (last && Date.now() - last.createdAt.getTime() < 2 * 3600_000) {
      const jump = Math.abs(q.usdPerOz - Number(last.usdPerOz)) / Number(last.usdPerOz);
      if (jump > MAX_JUMP) {
        notes.push(`Ignored a ${(jump * 100).toFixed(1)}% jump in ${metal} from ${q.source}; waiting for confirmation.`);
        continue;
      }
    }
    rows.push({
      metal,
      usdPerOz: q.usdPerOz,
      usdAed: CURRENCY.usdPeg,
      aedPerGram: aedPerGram(q.usdPerOz),
      source: q.source,
      fxSource: FX_SOURCE,
      observedAt: q.observedAt,
    });
  }
  const goldSpot = quotes.get("gold")?.usdPerOz ?? (byMetal.get("gold") ? Number(byMetal.get("gold")!.usdPerOz) : 0);
  if (goldSpot > 0) {
    try {
      await refreshGoldRates(goldSpot, notes);
    } catch (err) {
      notes.push(`Could not store Dubai gold rates (${err instanceof Error ? err.message : "unknown error"}).`);
    }
  }
  if (!rows.length) return notes;

  await db.priceSnapshot.createMany({ data: rows });
  // Keep today's close current, so charts and the performance table include today.
  const day = new Date(new Date().toISOString().slice(0, 10));
  await Promise.all(
    rows.map((r) =>
      db.priceDaily.upsert({
        where: { metal_day: { metal: r.metal, day } },
        create: { metal: r.metal, day, usdPerOz: r.usdPerOz, usdAed: r.usdAed, aedPerGram: r.aedPerGram, source: "snapshots" },
        update: { usdPerOz: r.usdPerOz, usdAed: r.usdAed, aedPerGram: r.aedPerGram },
      }),
    ),
  );
  afterRefreshHooks.forEach((hook) => void hook().catch(() => {}));
  return notes;
}

/**
 * Work that should run after new prices land (price alerts). Kept on globalThis:
 * the bundler can load this module more than once (route handlers, instrumentation),
 * and a hook registered on one copy must fire for refreshes made by any other.
 */
const hookStore = globalThis as unknown as { __orvanePriceHooks?: (() => Promise<void>)[] };
const afterRefreshHooks = (hookStore.__orvanePriceHooks ??= []);
export function onPricesRefreshed(hook: () => Promise<void>) {
  afterRefreshHooks.push(hook);
}

async function change24h(metal: Metal, current: number): Promise<number | null> {
  const dayAgo = await db.priceSnapshot.findFirst({
    where: { metal, createdAt: { lte: new Date(Date.now() - 24 * 3600_000) } },
    orderBy: { createdAt: "desc" },
    select: { aedPerGram: true, createdAt: true },
  });
  // A "24h" figure from a week-old reading would mislead; require one from the last 30 hours.
  if (dayAgo && Date.now() - dayAgo.createdAt.getTime() < 30 * 3600_000) {
    return ((current - Number(dayAgo.aedPerGram)) / Number(dayAgo.aedPerGram)) * 100;
  }
  const yesterday = await db.priceDaily.findFirst({
    where: { metal, day: { lt: new Date(new Date().toISOString().slice(0, 10)) }, aedPerGram: { not: null } },
    orderBy: { day: "desc" },
  });
  if (yesterday?.aedPerGram && Date.now() - yesterday.day.getTime() < 3 * 24 * 3600_000) {
    return ((current - Number(yesterday.aedPerGram)) / Number(yesterday.aedPerGram)) * 100;
  }
  return null;
}

/** The current market, refreshing from the sources when the stored prices are over a minute old. */
export async function getMarket(options: { refresh?: boolean; wait?: boolean } = {}): Promise<Market> {
  let latest = await latestSnapshots();
  const newest = Math.max(0, ...latest.map((s) => s?.createdAt.getTime() ?? 0));
  let notes: string[] = [];
  const due = Date.now() - newest > FRESH_MS || latest.some((s) => !s);
  // Stale-while-revalidate (performance pass, 1 Oct 2026): prices up to 10 minutes old are
  // served at once and refreshed after the response, so no page waits on the price APIs.
  // Older or missing prices (or `wait`, for the cron) still refresh before answering.
  const serveNow = !options.wait && latest.every(Boolean) && Date.now() - newest < STALE_AFTER_MS;
  if (options.refresh !== false && due && serveNow) {
    const work = () => refreshOnce().then(() => undefined, () => undefined);
    try {
      after(work);
    } catch {
      void work(); // outside a request (scripts): just start it
    }
  } else if (options.refresh !== false && due) {
    try {
      notes = await refreshOnce();
      latest = await latestSnapshots();
    } catch (err) {
      notes.push(`Price sources unavailable (${err instanceof Error ? err.message : "unknown error"}).`);
    }
  }

  const metals = {} as Record<Metal, MetalPrice | null>;
  await Promise.all(
    METAL_KEYS.map(async (metal, i) => {
      const s = latest[i];
      if (!s) {
        metals[metal] = null;
        return;
      }
      const aed = Number(s.aedPerGram);
      metals[metal] = {
        metal,
        usdPerOz: Number(s.usdPerOz),
        aedPerGram: aed,
        observedAt: s.observedAt.toISOString(),
        source: s.source,
        change24hPct: await change24h(metal, aed),
      };
    }),
  );

  const any = latest.find(Boolean);
  // Delayed if we couldn't reach a source recently, or (on a trading day) a source stopped updating.
  const lastChecked = Math.max(0, ...latest.map((s) => s?.createdAt.getTime() ?? 0));
  const oldestObserved = Math.min(...latest.map((s) => s?.observedAt.getTime() ?? 0));
  const marketClosed = isMetalsMarketClosed();
  const delayed =
    !any || Date.now() - lastChecked > STALE_AFTER_MS || (!marketClosed && Date.now() - oldestObserved > STALE_AFTER_MS * 6);

  const goldRates = goldRatesFrom(await db.goldRateSnapshot.findFirst({ orderBy: { createdAt: "desc" } }));

  return {
    metals,
    usdAed: any ? Number(any.usdAed) : null,
    fxSource: any?.fxSource ?? null,
    goldRates,
    checkedAt: new Date(lastChecked || Date.now()).toISOString(),
    delayed,
    marketClosed,
    notes,
  };
}
