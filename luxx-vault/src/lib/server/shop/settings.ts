import "server-only";
import { cache } from "react";
import { brand, shown } from "@/config/brand";
import type { ShopRules } from "@/lib/shop";
import { db } from "@/lib/server/db";

/**
 * The Official Shop's settings row, created with its defaults the first time
 * anyone needs it. Defaults are a starting point for the owner, editable in
 * /admin/shop/settings; payment details start empty (the owner types them).
 */
export const getShopSettings = cache(async () => {
  return db.shopSettings.upsert({ where: { id: "shop" }, create: { id: "shop" }, update: {} });
});

export type ShopSettingsRow = Awaited<ReturnType<typeof getShopSettings>>;

export function rulesOf(s: ShopSettingsRow): ShopRules {
  return {
    layawayEnabled: s.layawayEnabled,
    layawayDownPct: s.layawayDownPct,
    layawayMonths: s.layawayMonths,
    layawayMinAed: Number(s.layawayMinAed),
    codEnabled: s.codEnabled,
    codMaxAed: s.codMaxAed === null ? null : Number(s.codMaxAed),
    tabbyEnabled: s.tabbyEnabled,
    tamaraEnabled: s.tamaraEnabled,
    pickupAvailable: pickupBranches().length > 0,
  };
}

/** Where a buyer can pick up: the shop, once its address is published in brand.ts (none until then). */
export function pickupBranches(): { name: string; address: string }[] {
  const address = shown(brand.address);
  return address ? [{ name: `${brand.siteName}, ${brand.location.city}`, address }] : [];
}
