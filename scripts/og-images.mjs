// Screenshots the top of each post as its 1200x630 link-preview card in public/og/.
// Not a dependency of the site: npm i --no-save playwright-core, then with the site running
// (npm run dev, or any server on ./out), node scripts/og-images.mjs http://localhost:3000
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://localhost:3000";
const only = process.argv.slice(3);
const content = readFileSync(new URL("../src/lib/content.ts", import.meta.url), "utf8");
const posts = content.slice(content.indexOf("export const posts"), content.indexOf("export const movedPosts"));
const ids = [...posts.matchAll(/^\s+id: "([^"]+)"/gm)].map((match) => match[1]);

// Half-size viewport at 2x keeps the text readable when the card is shown small.
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 600, height: 315 },
  deviceScaleFactor: 2,
  colorScheme: "dark",
});

for (const id of ids.filter((entry) => only.length === 0 || only.includes(entry))) {
  const page = await context.newPage();
  await page.goto(`${base}/writing/${id}/`, { waitUntil: "networkidle" });
  await page.addStyleTag({
    content:
      "header, article > a { display: none !important } article { padding-top: 2rem !important } article > h1 { margin-top: 0 !important } body::after { content: \"\"; position: fixed; inset: auto 0 0 0; height: 3rem; background: linear-gradient(transparent, var(--bg)) }",
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${id}.png` });
  await page.close();
}

await browser.close();
