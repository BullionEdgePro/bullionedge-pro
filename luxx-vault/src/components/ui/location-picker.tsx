"use client";

import { useState } from "react";
import { EMIRATES, areasOf } from "@/lib/locations";
import { Field, Select } from "./field";

/**
 * Emirate → area, Dubai first. Submits `regionCode` (the emirate) and
 * `cityCode` (the area), names configurable. The UAE has no province level,
 * so `provinceCode` is always posted empty; `defaultProvince` is accepted
 * for compatibility and ignored.
 */
export function LocationPicker({
  defaultRegion = "",
  defaultCity = "",
  requireCity = true,
  names = { region: "regionCode", province: "provinceCode", city: "cityCode" },
  errors,
}: {
  defaultRegion?: string;
  defaultProvince?: string;
  defaultCity?: string;
  requireCity?: boolean;
  names?: { region: string; province: string; city: string };
  errors?: { region?: string; city?: string };
}) {
  const known = EMIRATES.some((e) => e.code === defaultRegion);
  const [region, setRegion] = useState(known ? defaultRegion : "");
  const [city, setCity] = useState(known && areasOf(defaultRegion).some((a) => a.code === defaultCity) ? defaultCity : "");
  const areas = areasOf(region);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Emirate" error={errors?.region}>
        {(p) => (
          <Select
            {...p}
            name={names.region}
            required
            value={region}
            onChange={(e) => {
              setRegion(e.target.value);
              setCity("");
            }}
          >
            <option value="">Select emirate</option>
            {EMIRATES.map((r) => (
              <option key={r.code} value={r.code}>
                {r.name}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <input type="hidden" name={names.province} value="" />

      <Field label={requireCity ? "Area" : "Area (optional)"} error={errors?.city}>
        {(p) => (
          <Select {...p} name={names.city} required={requireCity} value={city} disabled={!region} onChange={(e) => setCity(e.target.value)}>
            <option value="">{region ? "Select area" : "Choose an emirate first"}</option>
            {areas.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </div>
  );
}
