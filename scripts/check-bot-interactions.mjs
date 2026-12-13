import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3011";
const face = page => page.locator('[data-tab="md"] .album-artwork-layer img');
async function pixels(page) {
  return face(page).evaluate(img => {
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 32;
    const context = canvas.getContext("2d"); context.drawImage(img, 0, 0, 32, 32);
    const data = context.getImageData(0, 0, 32, 32).data, colors = {};
    let opaque = 0;
    for (let index = 0; index < data.length; index += 4) {
      if (data[index + 3] !== 255) continue;
      opaque++;
      const color = [...data.slice(index, index + 3)].join(",");
      colors[color] = (colors[color] ?? 0) + 1;
    }
    const eye = Object.entries(colors).sort((a, b) => b[1] - a[1])[0]?.[0];
    return { background: [...data.slice(0, 4)], eye: eye?.split(",").map(Number), opaque };
  });
}
// In dark mode the selected face sits on a 12% wash of its own eye color, drawn on the same SVG clock as the eyes.
const matches = frame => frame.eye && frame.background[3] >= 29 && frame.background[3] <= 32 && frame.eye.every((channel, index) => Math.abs(channel - frame.background[index]) * frame.background[3] / 255 <= 1.1);
const selectedSurface = (frame, colorScheme) => colorScheme === "dark" ? matches(frame) : frame.background[3] === 0;
for (const engine of [chromium, webkit].filter(engine => !process.env.BOT_BROWSER || engine.name() === process.env.BOT_BROWSER)) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    for (const colorScheme of ["light", "dark"]) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 852 }, colorScheme });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.route(/\.(?:mp4|webm|mov)(?:\?|$)/, route => route.abort());
      await page.goto(`${origin}/?inspect=off`, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => {
        window.__botPixelGrid = false;
        new MutationObserver(() => { if (document.querySelector('[data-tab="md"] .album-artwork-grid')) window.__botPixelGrid = true; }).observe(document.body, { childList: true, subtree: true });
      });
      // The bot is named for its destination, so address the element itself across both pages.
      const tab = page.locator('[data-tab="md"]');
      assert.equal(await page.getByRole("link", { name: "Agents", exact: true }).count(), 1);
      await tab.hover();
      await page.waitForFunction(() => document.querySelector('[data-tab="md"] [data-bot-hot]'));
      await page.waitForTimeout(100);
      const colors = new Set();
      for (let elapsed = 0; elapsed < 2300; elapsed += 60) {
        const frame = await pixels(page);
        assert.ok(frame.opaque > 20, "Unselected hover holds the eyes open, overriding blink");
        colors.add(frame.eye.join(","));
        await page.waitForTimeout(60);
      }
      assert.ok(colors.size >= 10, "Unselected hover cycles rapidly through the palette");
      await tab.click();
      await page.waitForURL(`${origin}/agents`);
      await page.waitForFunction(() => !document.querySelector('[data-tab="md"] [data-bot-hot]'));
      await page.mouse.move(0, 400);
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => window.__botPixelGrid), false);
      const initial = await pixels(page);
      assert.ok(selectedSurface(initial, colorScheme), `Selected surface (${colorScheme}): ${JSON.stringify(initial)}`);
      const first = (await pixels(page)).eye.join(",");
      let changed = false;
      for (let elapsed = 0; elapsed < 4300; elapsed += 80) {
        await page.waitForTimeout(80);
        const frame = await pixels(page);
        if (frame.opaque > 20 && frame.eye.join(",") !== first) { assert.ok(selectedSurface(frame, colorScheme)); changed = true; break; }
      }
      assert.ok(changed, "The eyes change color during a blink");
      const selectedSource = await face(page).getAttribute("src");
      await tab.hover();
      await page.waitForTimeout(400);
      assert.equal(await page.locator('[data-tab="md"] [data-bot-hot]').count(), 0, "Selected hover does not activate rapid colors");
      assert.equal(await face(page).getAttribute("src"), selectedSource, "Selected hover preserves the current blink animation");
      await page.mouse.move(0, 400);
      await page.waitForFunction(() => !document.querySelector('[data-tab="md"] [data-bot-hot]'));
      await page.waitForFunction(() => decodeURIComponent(document.querySelector('[data-tab="md"] img').getAttribute("src")).includes("animation:blink "));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForFunction(() => !decodeURIComponent(document.querySelector('[data-tab="md"] img').getAttribute("src")).includes("@keyframes"));
      const still = await pixels(page);
      await tab.hover();
      await page.waitForTimeout(400);
      assert.deepEqual(await pixels(page), still, "Reduced motion keeps eye colors still");
      assert.equal(await page.locator('[data-tab="md"] .album-artwork-grid').count(), 0);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ browser: engine.name(), colorScheme, noPixelSwap: true, selectedSurface: colorScheme === "dark" ? "tint" : "transparent", unselectedHoverColors: colors.size, selectedHoverUnchanged: true, reducedMotion: true }));
      await page.close();
    }
    const page = await browser.newPage({ viewport: { width: 393, height: 852 }, hasTouch: true });
    await page.goto(`${origin}/?inspect=off`, { waitUntil: "domcontentloaded" });
    await page.getByRole("link", { name: "Agents", exact: true }).tap();
    await page.waitForURL(`${origin}/agents`);
    await page.waitForTimeout(200);
    assert.equal(await page.locator('[data-tab="md"] [data-bot-hot]').count(), 0, "Tapping does not activate hover");
    assert.equal(await page.locator('[data-tab="md"] .album-artwork-grid').count(), 0);
    await page.close();
  } finally { await browser.close(); }
}
