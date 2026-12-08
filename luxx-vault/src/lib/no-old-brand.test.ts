import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Orvane Gold and Diamonds replaced Luxx4less (a Philippine shop) in place.
 * Nothing the site ships, seeds or stores may still carry the old name,
 * pesos, GCash or Philippine places.
 */
const OLD = /luxx|₱|\bPHP\b|gcash|antipolo|philippin|manila|quezon|makati|megamall|davao|\bcebu\b/i;

const ROOT = join(__dirname, "..", "..");
const WALK = ["src", "public", "scripts"];
const FILES = ["prisma/schema.prisma"];
const SKIP_DIRS = new Set(["src/generated"]);
const BINARY = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".ico", ".mp4", ".webm", ".woff", ".woff2", ".ttf", ".otf", ".glb", ".pdf", ".zip"]);

/** Files that name the old words on purpose: tests proving they are refused, and the scam detector's patterns. */
const ALLOWED = new Set([
  "src/lib/no-old-brand.test.ts",
  "src/config/brand.test.ts",
  "src/config/kyc.test.ts",
  "src/lib/phone.test.ts",
  "src/app/sell/schema.test.ts",
  "src/lib/scam-detect.ts",
  "src/lib/scam-detect.test.ts",
]);

function walk(dir: string, out: string[]) {
  for (const name of readdirSync(join(ROOT, dir))) {
    const rel = `${dir}/${name}`;
    if (SKIP_DIRS.has(rel)) continue;
    if (statSync(join(ROOT, rel)).isDirectory()) walk(rel, out);
    else if (!BINARY.has(extname(name).toLowerCase())) out.push(rel);
  }
}

describe("no trace of the old brand", () => {
  it("leaves no Luxx4less, peso, GCash or Philippine wording in shipped files", () => {
    const files: string[] = [...FILES];
    for (const dir of WALK) walk(dir, files);
    expect(files.length).toBeGreaterThan(100);
    const hits = files
      .filter((f) => !ALLOWED.has(f))
      .flatMap((f) =>
        readFileSync(join(ROOT, f), "utf8")
          .split("\n")
          .flatMap((line, i) => (OLD.test(line) ? [`${relative(ROOT, join(ROOT, f)).replace(/\\/g, "/")}:${i + 1}: ${line.trim().slice(0, 120)}`] : [])),
      );
    expect(hits).toEqual([]);
  });

  it("claims no founding year: 'Since 2019' was Luxx4less's, and Orvane's is not confirmed", () => {
    const files: string[] = [...FILES];
    for (const dir of WALK) walk(dir, files);
    const hits = files
      .filter((f) => !f.endsWith(".test.ts"))
      .flatMap((f) =>
        readFileSync(join(ROOT, f), "utf8")
          .split("\n")
          .flatMap((line, i) => (/since 2019/i.test(line) ? [`${f}:${i + 1}: ${line.trim().slice(0, 120)}`] : [])),
      );
    expect(hits).toEqual([]);
  });

  it("ships no bank account number: payment details live only in the database", () => {
    const IBAN = /\bAE\d{2}(?:\s?\d){19}\b/i;
    const files: string[] = [...FILES];
    for (const dir of WALK) walk(dir, files);
    const hits = files
      .filter((f) => !f.endsWith(".test.ts"))
      .flatMap((f) =>
        readFileSync(join(ROOT, f), "utf8")
          .split("\n")
          .flatMap((line, i) => (IBAN.test(line) ? [`${f}:${i + 1}: ${line.trim().slice(0, 120)}`] : [])),
      );
    expect(hits).toEqual([]);
  });
});
