/**
 * UAE locations: the seven emirates and their main areas, from
 * src/content/uae-locations.json (hand-curated; Dubai first).
 *
 * The database keeps the original column names: `regionCode` holds the
 * emirate, `cityCode` the area. The UAE has no level in between, so
 * `provinceCode` is always empty for new data — PROVINCES is an empty list
 * and any province code fails validation. The names Region/Province/City are
 * kept as the API so existing callers compile; Emirate/Area are aliases.
 *
 * The data is a few KB, so client components import this module directly.
 */
import data from "@/content/uae-locations.json";

export type Region = { code: string; name: string };
export type Province = { code: string; name: string; region: string };
export type City = { code: string; name: string; province: string | null; region: string };
export type Emirate = Region;
export type Area = City;

/** Location codes are lowercase kebab-case slugs, e.g. `dubai`, `dubai-marina`. */
export const LOCATION_CODE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isLocationCode = (value: string | null | undefined): value is string =>
  !!value && value.length <= 64 && LOCATION_CODE.test(value);

/** Emirates in display order (Dubai first). */
export const REGIONS: Region[] = data.emirates.map((e) => ({ code: e.code, name: e.name }));
/** The UAE has no province level. */
export const PROVINCES: Province[] = [];
/** Areas, grouped by emirate in display order, A–Z within each emirate. */
export const CITIES: City[] = data.emirates.flatMap((e) =>
  e.areas.map((a) => ({ code: a.code, name: a.name, province: null, region: e.code })).sort((a, b) => a.name.localeCompare(b.name)),
);
export const EMIRATES = REGIONS;
export const AREAS = CITIES;

const regionByCode = new Map(REGIONS.map((r) => [r.code, r]));
const provinceByCode = new Map(PROVINCES.map((p) => [p.code, p]));
const cityByCode = new Map(CITIES.map((c) => [c.code, c]));

export const regionName = (code: string | null | undefined) => (code ? (regionByCode.get(code)?.name ?? "") : "");
export const provinceName = (code: string | null | undefined) => (code ? (provinceByCode.get(code)?.name ?? "") : "");
export const cityName = (code: string | null | undefined) => (code ? (cityByCode.get(code)?.name ?? "") : "");
export const emirateName = regionName;
export const areaName = cityName;

/** Short emirate label. Emirate names are already short; kept for API compatibility. */
export const regionShort = (code: string | null | undefined) => regionName(code);

/** Areas of one emirate, A–Z. */
export const areasOf = (emirateCode: string | null | undefined): Area[] => (emirateCode ? CITIES.filter((c) => c.region === emirateCode) : []);

/** "Dubai Marina, Dubai" — the public place label (never a street address). */
export function placeLabel(cityCode: string | null | undefined, regionCode?: string | null): string {
  const city = cityCode ? cityByCode.get(cityCode) : undefined;
  if (city) {
    const where = regionShort(city.region);
    return where ? `${city.name}, ${where}` : city.name;
  }
  return regionShort(regionCode);
}

export function isValidLocation(regionCode: string, cityCode?: string | null, provinceCode?: string | null): boolean {
  if (!regionByCode.has(regionCode)) return false;
  if (provinceCode && provinceByCode.get(provinceCode)?.region !== regionCode) return false;
  if (cityCode) {
    const c = cityByCode.get(cityCode);
    if (!c || c.region !== regionCode) return false;
    if (provinceCode && c.province !== provinceCode) return false;
  }
  return true;
}
