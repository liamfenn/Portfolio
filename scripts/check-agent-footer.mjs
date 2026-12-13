import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3010";
const fixture = {
  isPlaying: true, title: "Everything In Its Right Place", artist: "Radiohead", album: "Kid A",
  albumImageUrl: "/images/redesign/avatar.webp", songUrl: "https://open.spotify.com/track/fixture",
  progressMs: 73000, durationMs: 241000,
};

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    for (const width of [1440, 393]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
      const errors = [];
      let spotifyRequests = 0, weatherRequests = 0;
      page.on("pageerror", error => errors.push(error.message));
      await page.route(/\.(?:mp4|webm|mov)(?:\?|$)/, route => route.abort());
      await page.route("**/api/spotify/now-playing", route => { spotifyRequests++; return route.fulfill({ json: { ...fixture, fetchedAt: new Date().toISOString() } }); });
      await page.route("**/api/weather", route => { weatherRequests++; return route.fulfill({ json: { temperature: 48, condition: "Clear", location: "Atlanta, GA" } }); });
      await page.goto(`${origin}/agents?inspect=off`);
      await page.bringToFront();
      await page.evaluate(() => document.fonts.ready);
      const footer = page.locator(".agent-footer");
      await footer.scrollIntoViewIfNeeded();
      await footer.getByRole("heading", { name: "Now playing", exact: true }).waitFor();
      assert.equal(await footer.getByRole("link", { name: fixture.title, exact: true }).getAttribute("href"), fixture.songUrl);
      assert.equal(await footer.getByRole("link", { name: fixture.title, exact: true }).getAttribute("target"), "_blank");
      assert.ok((await footer.innerText()).includes("Radiohead"));
      assert.deepEqual(await footer.locator(".agent-lead").evaluateAll(leads => leads.map(lead => [lead.textContent.trim(), getComputedStyle(lead).color === getComputedStyle(document.querySelector(".agent-document h2")).color])), [["Set in", true], ["Built in", true]]);
      assert.ok(!(await footer.innerText()).includes("Kid A"), "The footer names the artist without the album");
      assert.ok(!(await footer.innerText()).includes("in rotation lately"), "The footer has no listening intro");
      assert.ok((await footer.innerText()).includes("Office of Liam Fennell · © 2026"));
      assert.ok((await footer.innerText()).includes("Clear at 48°F"));
      assert.ok((await footer.locator("time").innerText()).match(/\d{1,2}:\d{2} [AP]M/));
      const progress = footer.getByRole("progressbar", { name: "Track progress" });
      const initial = Number(await progress.getAttribute("aria-valuenow"));
      await page.waitForFunction(initial => Number(document.querySelector('.agent-footer [role="progressbar"]').getAttribute("aria-valuenow")) >= initial + 900, initial, { timeout: 4000 });
      assert.ok(Number(await progress.getAttribute("aria-valuenow")) >= initial + 900, "The text progress follows the live clock");
      assert.equal(spotifyRequests, 1, "Both views share one Spotify subscription");
      assert.equal(weatherRequests, 1, "Both footers share one weather request");

      const type = await page.evaluate(() => {
        const mono = getComputedStyle(document.querySelector(".agent-document"));
        const sans = getComputedStyle(document.querySelector(".portfolio-collections"));
        const serif = getComputedStyle(document.querySelector("#portfolio-work .portfolio-bio"));
        const context = document.createElement("canvas").getContext("2d");
        const xHeight = style => { context.font = `400 ${parseFloat(style.fontSize) * 10}px ${style.fontFamily}`; return context.measureText("x").actualBoundingBoxAscent / 10; };
        const heights = [xHeight(mono), xHeight(sans), xHeight(serif)];
        return { size: mono.fontSize, leading: [mono.lineHeight, sans.lineHeight, serif.lineHeight], heights,
          opticalRatio: heights[0] / ((heights[1] + heights[2]) / 2), overflow: document.documentElement.scrollWidth > innerWidth };
      });
      assert.equal(type.overflow, false);
      assert.deepEqual(type.leading, Array(3).fill(width === 1440 ? "20px" : "18px"));
      assert.ok(Math.abs(type.opticalRatio - 1) < 0.05, "Mono lowercase optically matches the other body faces");
      await footer.screenshot({ path: `/tmp/agent-footer-${engine.name()}-${width}.png` });

      const nav = page.getByRole("navigation", { name: "Portfolio" });
      assert.equal(await page.locator("#agent-glyph-globe-slot .glyph-globe").count(), 1);
      assert.equal(await page.locator(".glyph-globe").count(), 1, "The globe moves instead of duplicating its physics controller");
      if (width === 1440) {
        await footer.getByRole("button", { name: "Play with the letters", exact: true }).click();
        await footer.getByRole("button", { name: "Put the letters back", exact: true }).waitFor();
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !document.querySelector(".glyph-swarm-layer"), null, { timeout: 15000 });
        await footer.getByRole("button", { name: "Play with the letters", exact: true }).click();
        await footer.getByRole("button", { name: "Put the letters back", exact: true }).waitFor();
        await nav.getByRole("link", { name: "Home", exact: true }).press("Enter");
        await page.waitForURL(`${origin}/`);
        await page.waitForFunction(() => !document.querySelector(".glyph-swarm-layer"));
      } else {
        await nav.getByRole("link", { name: "Home", exact: true }).click();
        await page.waitForURL(`${origin}/`);
      }
      await page.waitForFunction(() => document.querySelector(".portfolio-panels")?.dataset.phase === "idle");
      await page.waitForFunction(() => document.querySelector("#glyph-globe-slot .glyph-globe"));
      assert.equal(await page.locator("#agent-glyph-globe-slot .glyph-globe").count(), 0);
      assert.ok((await page.locator("#portfolio-work .portfolio-player").innerText()).includes(fixture.title));
      assert.ok((await page.locator("#portfolio-work .portfolio-footer").innerText()).includes("Clear at 48°F"));
      assert.equal(await page.locator(".glyph-globe").count(), 1, "Home reuses the same globe controller");
      await nav.getByRole("link", { name: "Agents", exact: true }).click();
      await page.waitForURL(`${origin}/agents`);
      await page.waitForFunction(() => document.querySelector(".portfolio-panels")?.dataset.phase === "idle");
      await footer.scrollIntoViewIfNeeded();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForTimeout(100);
      assert.equal(await footer.getByRole("button", { name: "Play with the letters", exact: true }).isDisabled(), true);
      await footer.getByRole("link", { name: "Back to top ↑", exact: true }).click();
      await page.waitForFunction(() => scrollY === 0);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ browser: engine.name(), width, type, liveProgress: true, sharedRequests: true, globeAndReturn: true, reducedMotion: true }));
      await page.close();

      const paused = await browser.newPage({ viewport: { width, height: 900 } });
      await paused.route(/\.(?:mp4|webm|mov)(?:\?|$)/, route => route.abort());
      await paused.route("**/api/spotify/now-playing", route => route.fulfill({ json: { ...fixture, isPlaying: false, title: "A very long song title ".repeat(10), artist: "An artist with a long name ".repeat(4), playedAt: new Date(Date.now() - 181000).toISOString() } }));
      await paused.route("**/api/weather", route => route.fulfill({ status: 503, body: "Unavailable" }));
      await paused.goto(`${origin}/agents?inspect=off`);
      await paused.locator(".agent-footer").getByRole("heading", { name: "Last played", exact: true }).waitFor();
      assert.equal(await paused.locator(".agent-footer [role=progressbar]").count(), 0);
      await paused.getByText("Weather unavailable", { exact: true }).waitFor();
      assert.ok((await paused.locator(".agent-footer").innerText()).includes("3m ago"));
      assert.equal(await paused.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await paused.close();
    }
    const noJs = await browser.newContext({ javaScriptEnabled: false });
    const page = await noJs.newPage();
    await page.goto(`${origin}/agents`);
    assert.equal(await page.locator(".agent-footer").getByRole("link", { name: "Spotify ↗", exact: true }).count(), 1);
    assert.ok((await page.locator(".agent-footer").innerText()).includes("Office of Liam Fennell"));
    await page.locator(".agent-footer").getByRole("link", { name: "Back to top ↑", exact: true }).click();
    await page.waitForFunction(() => scrollY === 0);
    await noJs.close();
  } finally { await browser.close(); }
}
