import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3004";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(`${origin}/?inspect=off`);
    await page.evaluate(() => document.fonts.ready);
    await page.bringToFront();
    const info = page.getByRole("link", { name: "Info", exact: true });
    const work = page.getByRole("link", { name: "Work", exact: true });
    const highlights = await page.evaluate(() => Boolean(globalThis.Highlight && CSS.highlights));
    await info.hover();
    if (highlights) await page.waitForFunction(() => document.querySelector('[data-tab="info"]')?.hasAttribute("data-link-glitch-active"));
    await work.hover();
    await page.waitForTimeout(200);
    assert.equal(await work.getAttribute("data-link-glitch-active"), null);
    await info.hover();
    await info.click();
    await page.waitForTimeout(300);
    assert.equal(await info.getAttribute("data-hover-glitch"), null);
    assert.equal(await info.getAttribute("data-link-glitch-active"), null);
    await work.hover();
    if (highlights) await page.waitForFunction(() => document.querySelector('[data-tab="work"]')?.hasAttribute("data-link-glitch-active"));
    await work.click();
    await page.mouse.move(0, 500);
    await page.waitForTimeout(350);
    const pop = () => page.evaluate(() => [".header-avatar", ".header-tabs"].map(selector => {
      const style = getComputedStyle(document.querySelector(selector));
      return { opacity: style.opacity, transform: style.transform, filter: style.filter, visibility: style.visibility, duration: style.transitionDuration, timing: style.transitionTimingFunction };
    }));
    const periodFrames = await page.evaluate(async () => {
      const card = document.querySelector(".homepage-card");
      scrollTo({ top: scrollY + card.getBoundingClientRect().top, behavior: "instant" });
      const frames = [];
      const start = performance.now();
      while (performance.now() - start < 750) {
        await new Promise(requestAnimationFrame);
        const period = document.querySelector(".header-period");
        if (!period) continue;
        frames.push({ opacity: Number(getComputedStyle(period).opacity), transform: getComputedStyle(period).transform, filter: getComputedStyle(period).filter, right: document.querySelector(".portfolio-header").getBoundingClientRect().right - document.querySelector(".header-fill").getBoundingClientRect().right });
      }
      return frames;
    });
    assert.ok(periodFrames.some(frame => frame.right > 1 && frame.opacity === 0), "Quarter stays hidden while the bar expands");
    assert.ok(periodFrames.filter(frame => frame.opacity > 0).every(frame => Math.abs(frame.right) < .6), "Quarter appears only after the bar reaches its full width");
    assert.ok(periodFrames.some(frame => frame.opacity > 0 && frame.opacity < 1), "Quarter fades in after the expansion");
    assert.ok(periodFrames.some(frame => frame.opacity > 0 && frame.opacity < 1 && frame.transform !== "none" && frame.filter !== "none"), "Quarter grows and unblurs during its fade");
    assert.equal(periodFrames.at(-1).opacity, 1);
    assert.equal(periodFrames.at(-1).transform, "none");
    assert.equal(periodFrames.at(-1).filter, "none");
    let samples = await pop();
    assert.deepEqual(samples[0], samples[1], "Tabs and avatar share every exit property and timing");
    assert.equal(samples[1].opacity, "0");
    assert.equal(samples[1].visibility, "hidden");
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(100);
    samples = await pop();
    assert.deepEqual(samples[0], samples[1], "Tabs and avatar share every re-entry property and timing");
    await page.waitForTimeout(300);
    assert.equal((await pop())[1].opacity, "1");

    const alphaCards = page.locator(".homepage-card:has([data-media-alpha])");
    const alphaResults = [];
    for (let index = 0; index < await alphaCards.count(); index++) {
      const card = alphaCards.nth(index);
      await card.scrollIntoViewIfNeeded();
      await card.locator("video").waitFor({ state: "visible" });
      await page.waitForFunction(index => {
        const video = document.querySelectorAll(".homepage-card:has([data-media-alpha]) video")[index];
        return video?.dataset.frameReady === "true";
      }, index, { timeout: 45000 });
      const video = card.locator("video");
      const decoded = await video.evaluate(video => {
        const canvas = document.createElement("canvas"); canvas.width = canvas.height = 160;
        const context = canvas.getContext("2d"); context.drawImage(video, 0, 0, 160, 160);
        const pixels = context.getImageData(0, 0, 160, 160).data;
        return { format: video.dataset.alphaFormat, cornerAlpha: pixels[3], opaquePixels: pixels.filter((value, index) => index % 4 === 3 && value === 255).length };
      });
      const transparent = decoded.format === "hevcAlpha" || decoded.format === "webmAlpha";
      if (transparent) {
        assert.equal(decoded.cornerAlpha, 0);
        assert.ok(decoded.opaquePixels > 0);
      }
      await card.evaluate(node => {
        const header = document.querySelector(".portfolio-header").getBoundingClientRect();
        scrollTo({ top: scrollY + node.getBoundingClientRect().top + node.clientWidth / 2 - (header.top + header.height / 2), behavior: "instant" });
      });
      await page.waitForTimeout(400);
      const stacking = await card.evaluate(node => {
        const surface = node.querySelector(".project-preview-media");
        const backing = node.querySelector(".homepage-project-media");
        const header = document.querySelector(".portfolio-header");
        const style = document.createElement("style");
        style.textContent = ".project-preview-media, .project-preview-video, .header-fill, .homepage-project-media { pointer-events: auto !important; }";
        document.head.append(style);
        try {
          const box = header.getBoundingClientRect();
          const layers = document.elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return {
            media: layers.findIndex(layer => layer === surface || surface.contains(layer)),
            header: layers.findIndex(layer => layer === header || header.contains(layer)),
            backing: layers.indexOf(backing),
            fill: getComputedStyle(surface).backgroundColor,
          };
        } finally { style.remove(); }
      });
      assert.ok(stacking.header >= 0 && stacking.media >= 0, JSON.stringify(stacking));
      assert.ok(transparent ? stacking.media < stacking.header : stacking.media > stacking.header, JSON.stringify({ decoded, stacking }));
      assert.ok(stacking.backing > stacking.header, "The tile backing stays below the header");
      await page.screenshot({ path: `/tmp/homepage-alpha-${engine.name()}-${index}.png` });
      alphaResults.push({ ...decoded, stacking });
    }
    await page.setViewportSize({ width: 393, height: 852 });
    await page.waitForTimeout(500);
    const mobileAlpha = alphaCards.first();
    await mobileAlpha.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const video = document.querySelector(".homepage-card:has([data-media-alpha]) video");
      return video?.dataset.frameReady === "true" && video.dataset.alphaFormat === "h264";
    }, undefined, { timeout: 45000 });
    assert.equal(await mobileAlpha.locator(".project-preview-media").evaluate(node => getComputedStyle(node).zIndex), "auto");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(() => !document.querySelector(".header-period"));
    await page.locator(".homepage-card").first().evaluate(node => scrollTo({ top: scrollY + node.getBoundingClientRect().top, behavior: "instant" }));
    await page.waitForFunction(() => document.querySelector(".header-period"));
    assert.equal(await page.locator(".header-period").evaluate(node => getComputedStyle(node).animationDelay), "0s");
    assert.equal(await page.locator(".header-tabs").evaluate(node => getComputedStyle(node).transitionDuration.split(",").every(value => value.trim() === "0s")), true);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ browser: engine.name(), hover: highlights, matchingPop: true, alphaResults, mobileFallback: true, reducedMotion: true }));
  } finally { await browser.close(); }
}
