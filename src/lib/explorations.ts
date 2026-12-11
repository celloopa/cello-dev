/** /explorations pieces, newest first, from the drop folder (src/content/explorations + public/explorations). */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { getCollection } from "astro:content";
const req = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
const sharp = req("sharp");

const inPublic = (src: string) => fs.existsSync(path.join(process.cwd(), "public", src));

export async function loadPieces() {
  const entries = await getCollection("explorations");
  const pieces = await Promise.all(
    entries.map(async ({ id, data }) => {
      const { width, height } = await sharp(path.join(process.cwd(), "public", data.poster)).metadata();
      // webm first, mp4 as the fallback; either file alone works.
      const stem = data.media?.replace(/\.(?:mp4|webm)$/, "");
      const sources = stem ? [`${stem}.webm`, `${stem}.mp4`].filter(inPublic) : [];
      return {
        slug: id,
        ...data,
        sources,
        ratio: `${width} / ${height}`,
        dateLabel: data.date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }),
      };
    }),
  );
  return pieces.sort((a, b) => b.date.valueOf() - a.date.valueOf() || a.title.localeCompare(b.title));
}
