import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3011";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    for (const width of [1440, 393]) {
      const page = await browser.newPage({ viewport: { width, height: 852 }, colorScheme: "light" });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.route(/\.(?:mp4|webm|mov)(?:\?|$)/, route => route.abort());
      await page.route("**/api/spotify/now-playing", route => route.fulfill({ json: { isPlaying: true, title: "Romance", artist: "Fontaines D.C.", albumImageUrl: "/images/redesign/avatar.webp", songUrl: "https://open.spotify.com/", progressMs: 79000, durationMs: 220000, fetchedAt: new Date().toISOString() } }));
      await page.route("**/api/weather", route => route.fulfill({ json: { temperature: 71, condition: "Partly cloudy" } }));
      await page.goto(`${origin}/?inspect=off`);
      await page.evaluate(() => document.fonts.ready);
      const nav = page.getByRole("navigation", { name: "Portfolio" });
      const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      assert.equal(await background(), "rgb(255, 255, 255)");
      assert.equal(await page.getByRole("button", { name: "Cycle color theme" }).count(), 0, "Theme control belongs only to debug");
      assert.equal(await page.locator("html").getAttribute("data-theme"), null);
      await page.emulateMedia({ colorScheme: "dark" });
      await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === "rgb(24, 22, 32)");
      const roles = await page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        return Object.fromEntries(["--text-primary", "--text-secondary", "--text-muted", "--bg-secondary-fill", "--palette-ink-opacity"].map(token => [token, style.getPropertyValue(token).trim()]));
      });
      const alpha = value => value.startsWith("#") ? (value.length === 5 ? parseInt(value.slice(-1), 16) / 15 : parseInt(value.slice(-2), 16) / 255) : Number(value.match(/\/\s*([\d.]+)/)?.[1] ?? 1);
      for (const [token, expected] of [["--text-primary", .92], ["--text-secondary", .70], ["--text-muted", .53], ["--bg-secondary-fill", .045]]) {
        assert.ok(Math.abs(alpha(roles[token]) - expected) < .004, `${token}: ${roles[token]}`);
      }
      assert.equal(Number(roles["--palette-ink-opacity"]), 1);
      await page.evaluate(() => { window.__themeMedia = [...document.querySelectorAll(".homepage-project-media")]; });
      const bot = nav.getByRole("link", { name: "Agents", exact: true });
      assert.equal(await bot.evaluate(node => getComputedStyle(node).backgroundColor), "rgb(24, 22, 32)", "Unselected bot has the page background");
      assert.equal(await bot.locator(".homepage-album").evaluate(node => getComputedStyle(node).backgroundColor), "rgba(0, 0, 0, 0)");
      await page.screenshot({ path: `/tmp/portfolio-dark-home-${engine.name()}-${width}.png` });
      await bot.click();
      await page.waitForURL(`${origin}/agents`);
      await page.waitForTimeout(400);
      assert.equal(await page.locator(".header-avatar").isVisible(), true, "Agent identity retains the leading portrait");
      await page.waitForFunction(() => document.querySelector(".header-avatar img").currentSrc.includes("avatar-dark.webp"));
      const portrait = await page.locator(".header-avatar").evaluate(node => {
        const box = node.getBoundingClientRect(), header = node.closest(".portfolio-header"), label = header.querySelector(".header-label").getBoundingClientRect();
        return { width: box.width, height: box.height, left: box.left - header.getBoundingClientRect().left, gap: label.left - box.right, expectedGap: parseFloat(getComputedStyle(header).getPropertyValue("--portfolio-panel-padding")) };
      });
      assert.equal(portrait.width, width === 1440 ? 32 : 28);
      assert.equal(portrait.height, portrait.width);
      assert.equal(portrait.left, 0);
      assert.equal(portrait.gap, portrait.expectedGap);
      assert.equal(await page.locator(".header-identity .sr-only").innerText(), "liam.md");
      assert.equal(await page.locator(".agent-row-number").first().evaluate(node => getComputedStyle(node).color), await page.evaluate(() => { const probe = document.body.appendChild(Object.assign(document.createElement("span"), { style: "color: var(--text-muted)" })); const color = getComputedStyle(probe).color; probe.remove(); return color; }), "Line numbers retain the tertiary color in dark mode");
      assert.equal(await nav.locator(".header-bot").getAttribute("data-selected"), "true");
      // Dark mode swaps the gray selected fill for a low-opacity wash of the bot's eye color, drawn in its SVG.
      assert.equal(await nav.locator(".header-bot").evaluate(node => getComputedStyle(node).backgroundColor), await background());
      assert.match(decodeURIComponent(await nav.locator(".header-bot img").first().getAttribute("src")), /<path class="background" fill="#[0-9A-Fa-f]{6}" opacity="\.12"/);
      await page.screenshot({ path: `/tmp/portfolio-dark-agents-${engine.name()}-${width}.png` });
      // The portrait keeps the hidden debug menu reachable on Home.
      await page.goto(`${origin}/?inspect`);
      await page.getByRole("button", { name: "Open design controls", exact: true }).click();
      const toggle = page.getByRole("button", { name: "Cycle color theme" });
      assert.equal(await toggle.getAttribute("data-theme-preference"), "system");
      await toggle.click();
      assert.equal(await toggle.getAttribute("data-theme-preference"), "dark");
      await toggle.click();
      assert.equal(await toggle.getAttribute("data-theme-preference"), "light");
      assert.equal(await background(), "rgb(255, 255, 255)");
      await page.emulateMedia({ colorScheme: "light" });
      assert.equal(await background(), "rgb(255, 255, 255)");
      await page.emulateMedia({ colorScheme: "dark" });
      assert.equal(await background(), "rgb(255, 255, 255)", "Debug override survives system changes");
      await toggle.click();
      assert.equal(await toggle.getAttribute("data-theme-preference"), "system");
      assert.equal(await background(), "rgb(24, 22, 32)");
      await page.waitForFunction(() => [...document.querySelectorAll('meta[name="theme-color"]')].every(meta => meta.content === '#181620'));
      await page.reload();
      assert.equal(await page.locator("html").getAttribute("data-theme"), null, "Debug override resets on a fresh visit");
      await page.emulateMedia({ colorScheme: "light" });
      await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === "rgb(255, 255, 255)");
      await page.waitForFunction(() => [...document.querySelectorAll('meta[name="theme-color"]')].every(meta => ['#fff', '#ffffff'].includes(meta.content)));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ browser: engine.name(), width, systemTheme: true, translucentRoles: roles, debugOverride: true, agentHeader: true }));
      await page.close();
    }
    for (const colorScheme of ["light", "dark"]) {
      const context = await browser.newContext({ javaScriptEnabled: false, colorScheme });
      const page = await context.newPage();
      await page.goto(`${origin}/agents`);
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), colorScheme === "dark" ? "rgb(24, 22, 32)" : "rgb(255, 255, 255)");
      assert.equal(await page.locator(".header-avatar").isVisible(), true);
      assert.equal(await page.locator("#portfolio-md").isVisible(), true);
      await context.close();
    }
  } finally { await browser.close(); }
}
