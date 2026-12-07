import "server-only";
import { METALS, type Metal } from "@/config/catalog";
import { CURRENCY } from "@/config/currency";
import { aedPerGram } from "@/lib/pricing";
import { db } from "../db";
import { env } from "../env";
import { goldApiHistory } from "./sources";

export type SeriesRange = "1D" | "1W" | "1M" | "6M" | "1Y" | "5Y" | "20Y";
export const SERIES_RANGES: readonly SeriesRange[] = ["1D", "1W", "1M", "6M", "1Y", "5Y", "20Y"];

export type SeriesPoint = { t: string; aedPerGram: number; usdPerOz: number };

const DAY_MS = 24 * 3600_000;
const RANGE_DAYS: Record<SeriesRange, number> = { "1D": 1, "1W": 7, "1M": 30, "6M": 182, "1Y": 365, "5Y": 1826, "20Y": 7305 };
const MAX_POINTS = 240;

function downsample<T>(rows: T[], max = MAX_POINTS): T[] {
  if (rows.length <= max) return rows;
  const step = rows.length / max;
  const out: T[] = [];
  for (let i = 0; i < max; i++) out.push(rows[Math.floor(i * step)]!);
  out.push(rows[rows.length - 1]!);
  return out;
}

/**
 * Price history for a chart. Short ranges come from our own snapshots; longer
 * ones from daily closes. Returns what exists: a new site starts with a short
 * history and the chart says so, rather than drawing invented data.
 */
export async function getSeries(metal: Metal, range: SeriesRange): Promise<SeriesPoint[]> {
  const since = new Date(Date.now() - RANGE_DAYS[range] * DAY_MS);
  if (range === "1D" || range === "1W") {
    const rows = await db.priceSnapshot.findMany({
      where: { metal, createdAt: { gte: since } },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true, aedPerGram: true, usdPerOz: true },
    });
    return downsample(rows).map((r) => ({ t: r.createdAt.toISOString(), aedPerGram: Number(r.aedPerGram), usdPerOz: Number(r.usdPerOz) }));
  }
  const rows = await db.priceDaily.findMany({
    where: { metal, day: { gte: since }, aedPerGram: { not: null } },
    orderBy: { day: "asc" },
    select: { day: true, aedPerGram: true, usdPerOz: true },
  });
  return downsample(rows).map((r) => ({ t: r.day.toISOString().slice(0, 10), aedPerGram: Number(r.aedPerGram), usdPerOz: Number(r.usdPerOz) }));
}

export type PerformanceRow = { label: string; days: number; changeAed: number | null; changePct: number | null };

const PERIODS: { label: string; days: number }[] = [
  { label: "Today", days: 1 },
  { label: "30 days", days: 30 },
  { label: "6 months", days: 182 },
  { label: "1 year", days: 365 },
  { label: "5 years", days: 1826 },
  { label: "20 years", days: 7305 },
];

/** Change in AED per gram (pure metal) over standard periods; null where history doesn't reach back that far. */
export async function getPerformance(metal: Metal, currentAedPerGram: number): Promise<PerformanceRow[]> {
  return Promise.all(
    PERIODS.map(async (p) => {
      const target = new Date(Date.now() - p.days * DAY_MS);
      const past = await db.priceDaily.findFirst({
        where: { metal, day: { lte: target }, aedPerGram: { not: null } },
        orderBy: { day: "desc" },
        select: { day: true, aedPerGram: true },
      });
      // Only accept a reading close to the target date (a week of slack for holidays and weekends).
      if (!past?.aedPerGram || target.getTime() - past.day.getTime() > 7 * DAY_MS) {
        return { ...p, changeAed: null, changePct: null };
      }
      const then = Number(past.aedPerGram);
      return { ...p, changeAed: currentAedPerGram - then, changePct: ((currentAedPerGram - then) / then) * 100 };
    }),
  );
}

/** How far back our daily history reaches, per metal. */
export async function historyCoverage(): Promise<Record<Metal, string | null>> {
  const out = {} as Record<Metal, string | null>;
  await Promise.all(
    METALS.map(async ({ value }) => {
      const first = await db.priceDaily.findFirst({ where: { metal: value, aedPerGram: { not: null } }, orderBy: { day: "asc" }, select: { day: true } });
      out[value] = first ? first.day.toISOString().slice(0, 10) : null;
    }),
  );
  return out;
}

/**
 * Fill 20 years of daily closes from gold-api.com (needs GOLD_API_KEY; the free
 * tier allows 10 history calls an hour, this uses one per metal) and convert to
 * dirhams at the fixed 3.6725 USD peg. Days we already have from our
 * own snapshots are left alone. Safe to run repeatedly.
 */
export async function backfillHistory(years = 20): Promise<{ metal: Metal; added: number }[]> {
  const key = env().GOLD_API_KEY;
  if (!key) throw new Error("GOLD_API_KEY is not set");
  const to = new Date();
  const from = new Date(Date.now() - years * 365.25 * DAY_MS);

  const results: { metal: Metal; added: number }[] = [];
  for (const { value: metal } of METALS) {
    const rows = await goldApiHistory(metal, key, from, to);
    const data = rows.flatMap(([day, usdPerOz]) => {
      return [
        {
          metal,
          day: new Date(day),
          usdPerOz,
          usdAed: CURRENCY.usdPeg,
          aedPerGram: aedPerGram(usdPerOz),
          source: "gold-api.com history",
        },
      ];
    });
    const res = await db.priceDaily.createMany({ data, skipDuplicates: true });
    results.push({ metal, added: res.count });
  }
  return results;
}
