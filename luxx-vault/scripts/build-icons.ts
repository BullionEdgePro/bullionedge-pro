/**
 * Favicon, app icons and downloadable logo files from the Orvane emblem.
 *
 *   npm run brand:icons
 *
 * Writes:
 *   src/app/icon.svg, src/app/apple-icon.png, public/icons/icon-{192,512}.png
 *   public/brand/orvane-*.svg (and a PNG of the stacked logo for social posts)
 */
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { emblemSvg, lockupSvg } from "../src/components/brand/logo-svg";

const VELVET = "#17101F";

async function main() {
  // Favicon: the small-size emblem on velvet with rounded corners.
  await writeFile("src/app/icon.svg", emblemSvg({ id: "fav", detail: "simple", background: VELVET, backgroundRadius: 40 }));

  // App icons: platform masks crop corners, so square corners and a safe margin.
  const app = Buffer.from(emblemSvg({ id: "app", detail: "full", background: VELVET, inset: 22 }));
  await sharp(app, { density: 600 }).resize(180, 180).png().toFile("src/app/apple-icon.png");
  await mkdir("public/icons", { recursive: true });
  for (const size of [192, 512]) {
    await sharp(app, { density: 600 }).resize(size, size).png().toFile(`public/icons/icon-${size}.png`);
  }

  // Logo files for the owner, printers and social media.
  await mkdir("public/brand", { recursive: true });
  const files: Record<string, string> = {
    "orvane-emblem.svg": emblemSvg({ id: "e", detail: "full" }),
    "orvane-emblem-foil.svg": emblemSvg({ id: "f", detail: "full", frame: "foil" }),
    "orvane-emblem-small.svg": emblemSvg({ id: "s", detail: "simple" }),
    "orvane-emblem-white.svg": emblemSvg({ id: "w", detail: "mono", color: "#FFFFFF" }),
    "orvane-emblem-black.svg": emblemSvg({ id: "k", detail: "mono", color: "#1C1A22" }),
    "orvane-logo-stacked.svg": lockupSvg({ id: "ls", detail: "full", layout: "stacked" }),
    "orvane-logo-horizontal.svg": lockupSvg({ id: "lh", detail: "full", layout: "horizontal" }),
    "orvane-logo-stacked-on-black.svg": lockupSvg({ id: "lb", detail: "full", layout: "stacked", background: "#000000" }),
  };
  for (const [name, svg] of Object.entries(files)) await writeFile(`public/brand/${name}`, svg);
  await sharp(Buffer.from(files["orvane-logo-stacked-on-black.svg"]!), { density: 600 })
    .resize(1080)
    .png()
    .toFile("public/brand/orvane-logo-stacked-1080.png");

  console.log(`Icons and ${Object.keys(files).length + 1} logo files written.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
