import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3004";
async function checkAlphaCards(page, browserName, label, requireAlpha = false) {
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
      return { format: video.dataset.alphaFormat, width: video.videoWidth, cornerAlpha: pixels[3], opaquePixels: pixels.filter((value, index) => index % 4 === 3 && value === 255).length };
    });
    const transparent = decoded.format === "hevcAlpha" || decoded.format === "webmAlpha";
    if (requireAlpha) assert.ok(transparent, JSON.stringify(decoded));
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
          backingFill: getComputedStyle(backing).backgroundColor,
          secondary: getComputedStyle(document.documentElement).getPropertyValue("--bg-secondary-fill").trim(),
        };
      } finally { style.remove(); }
    });
    assert.ok(stacking.header >= 0 && stacking.media >= 0, JSON.stringify(stacking));
    assert.ok(transparent ? stacking.media < stacking.header : stacking.media > stacking.header, JSON.stringify({ decoded, stacking }));
    assert.ok(stacking.backing > stacking.header, "The tile backing stays below the header");
    assert.equal(stacking.fill, "rgba(0, 0, 0, 0)");
    const secondary = await page.evaluate(value => {
      const sample = document.createElement("span"); sample.style.backgroundColor = value; document.body.append(sample);
      const color = getComputedStyle(sample).backgroundColor; sample.remove(); return color;
    }, stacking.secondary);
    assert.equal(stacking.backingFill, secondary, "The backing uses the current theme’s secondary surface");
    await page.screenshot({ path: `/tmp/homepage-alpha-${browserName}-${label}-${index}.png` });
    alphaResults.push({ ...decoded, stacking });
  }
  return alphaResults;
}

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(`${origin}/?inspect=off`);
    await page.evaluate(() => document.fonts.ready);
    await page.bringToFront();
    const pop = () => page.evaluate(() => [".header-avatar", ".header-bot"].map(selector => {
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
    assert.deepEqual(samples[0], samples[1], "Bot and avatar share every exit property and timing");
    assert.equal(samples[1].opacity, "0");
    assert.equal(samples[1].visibility, "hidden");
    // Reverse twice before the motion settles. The avatar must never cover visible text.
    const returnFrames = await page.evaluate(async () => {
      const bar = document.querySelector(".portfolio-header");
      const avatar = bar.querySelector(".header-avatar"), bot = bar.querySelector(".header-bot"), label = bar.querySelector(".header-label");
      const identity = bar.querySelector(".header-identity"), shown = identity.querySelector("[aria-hidden='true']");
      const date = bar.querySelector(".header-period"), fill = bar.querySelector(".header-fill");
      const boundary = document.querySelector(".homepage-card").getBoundingClientRect().top + scrollY - bar.getBoundingClientRect().bottom;
      const opacity = node => Number(getComputedStyle(node).opacity);
      const frames = [];
      for (const [offset, duration] of [[-1, 180], [1, 120], [-1, 450]]) {
        scrollTo({ top: boundary + offset, behavior: "instant" });
        const start = performance.now();
        while (performance.now() - start < duration) {
          await new Promise(requestAnimationFrame);
          const left = label.getBoundingClientRect().left;
          frames.push({ avatar: opacity(avatar), bot: opacity(bot), identity: opacity(identity), text: shown.textContent, colored: !!shown.querySelector("span[style]"), date: opacity(date),
            gap: left - avatar.getBoundingClientRect().right, inset: left - fill.getBoundingClientRect().left });
        }
      }
      return frames;
    });
    assert.ok(returnFrames.some(frame => frame.date > 0 && frame.date < 1), "Date fades away on return");
    assert.ok(returnFrames.some(frame => frame.avatar > 0 && frame.avatar < 1), "Portrait fades back in");
    assert.ok(returnFrames.every(frame => frame.avatar === frame.bot), "Controls stay in sync throughout the reversal");
    assert.ok(returnFrames.every(frame => !frame.avatar || frame.gap >= 0), "Portrait clears the label during reversals");
    // One label scrambles between the name and the company instead of crossfading two.
    assert.ok(returnFrames.every(frame => frame.identity === 1 && frame.text.trim()), "The label never fades or blanks");
    assert.ok(returnFrames.some(frame => frame.colored), "The label color-glitches between the name and the company");
    assert.ok(returnFrames.every(frame => Math.abs(frame.inset - 10) < .1), "Label stays anchored to the fill");
    await page.waitForFunction(() => document.querySelector(".header-identity [aria-hidden='true']").textContent === "Liam Fennell");
    assert.equal(await page.locator(".header-identity").getAttribute("href"), null, "The name is not a link");
    samples = await pop();
    assert.deepEqual(samples[0], samples[1], "Bot and avatar share every re-entry property and timing");
    assert.equal(samples[1].opacity, "1");
    assert.equal(await page.locator(".header-identity .sr-only").innerText(), "Liam Fennell");

    const alphaResults = await checkAlphaCards(page, engine.name(), "desktop");
    await page.setViewportSize({ width: 393, height: 852 });
    await page.waitForTimeout(500);
    await checkAlphaCards(page, engine.name(), "resized-mobile", true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(() => !document.querySelector(".portfolio-header.is-over-images"));
    await page.locator(".homepage-card").first().evaluate(node => scrollTo({ top: scrollY + node.getBoundingClientRect().top, behavior: "instant" }));
    await page.waitForFunction(() => document.querySelector(".portfolio-header.is-over-images"));
    assert.equal(await page.locator(".header-period").evaluate(node => getComputedStyle(node).transitionDelay), "0s");
    assert.equal(await page.locator(".header-bot").evaluate(node => getComputedStyle(node).transitionDuration.split(",").every(value => value.trim() === "0s")), true);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ browser: engine.name(), matchingPop: true, alphaResults, mobileAlpha: true, reducedMotion: true }));
    await page.close();
    for (const colorScheme of ["light", "dark"]) {
      const mobile = await browser.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme });
      await mobile.goto(`${origin}/?inspect=off`);
      await mobile.bringToFront();
      const alpha = await checkAlphaCards(mobile, engine.name(), `mobile-${colorScheme}`, true);
      assert.ok(alpha.every(result => result.width <= 800), "Fresh mobile visits use the responsive 800px rung or smaller");
      const source = await mobile.locator(".homepage-card:has([data-media-alpha]) video").last().getAttribute("src");
      await mobile.emulateMedia({ colorScheme: colorScheme === "dark" ? "light" : "dark" });
      const switched = await checkAlphaCards(mobile, engine.name(), `mobile-from-${colorScheme}`, true);
      assert.notEqual(switched.at(-1).stacking.backingFill, alpha.at(-1).stacking.backingFill, "A live system-theme change updates the tile background");
      assert.equal(await mobile.locator(".homepage-card:has([data-media-alpha]) video").last().getAttribute("src"), source, "Theme changes do not replace video sources");
      await mobile.close();
      console.log(JSON.stringify({ browser: engine.name(), mobileTheme: colorScheme, alpha: true, themedBacking: true, liveThemeChange: true }));
    }
    const estimate = await browser.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await estimate.addInitScript(() => Object.defineProperty(navigator, "mediaCapabilities", { value: { decodingInfo: async () => ({ supported: true, smooth: false, powerEfficient: false }) } }));
    await estimate.goto(`${origin}/?inspect=off`);
    await estimate.bringToFront();
    await checkAlphaCards(estimate, engine.name(), "mobile-pessimistic-estimate", true);
    await estimate.close();
    console.log(JSON.stringify({ browser: engine.name(), mobileVerifiedAlphaOverridesEstimate: true }));

    const struggling = await browser.newPage({ viewport: { width: 393, height: 852 }, hasTouch: true });
    await struggling.addInitScript(() => {
      const samples = new WeakMap();
      HTMLVideoElement.prototype.getVideoPlaybackQuality = function () {
        const first = !samples.has(this); samples.set(this, true);
        return { totalVideoFrames: first ? 0 : 180, droppedVideoFrames: first ? 0 : 80 };
      };
    });
    await struggling.goto(`${origin}/?inspect=off`);
    await struggling.bringToFront();
    await struggling.locator(".homepage-card:has([data-media-alpha])").first().scrollIntoViewIfNeeded();
    await struggling.waitForFunction(() => {
      const video = document.querySelector(".homepage-card:has([data-media-alpha]) video");
      return video.dataset.frameReady === "true" && video.dataset.alphaFormat !== "h264";
    });
    await struggling.waitForFunction(() => {
      const video = document.querySelector(".homepage-card:has([data-media-alpha]) video");
      return video.dataset.frameReady === "true" && video.dataset.alphaFormat === "h264";
    }, undefined, { timeout: 15000 });
    assert.equal(await struggling.locator(".homepage-card:has([data-media-alpha]) .project-preview-media").first().evaluate(node => getComputedStyle(node).zIndex), "auto");
    await struggling.close();
    console.log(JSON.stringify({ browser: engine.name(), mobileMeasuredDropFallback: true }));

    const fallback = await browser.newPage({ viewport: { width: 393, height: 852 }, hasTouch: true });
    await fallback.route("**/videos/support/*", route => route.abort());
    await fallback.goto(`${origin}/?inspect=off`);
    await fallback.bringToFront();
    const matte = await checkAlphaCards(fallback, engine.name(), "mobile-fallback");
    assert.ok(matte.every(result => result.format === "h264"), "A failed alpha probe keeps the matte below the header");
    await fallback.emulateMedia({ reducedMotion: "reduce" });
    await fallback.waitForFunction(() => [...document.querySelectorAll(".homepage-card video")].every(video => !video.hasAttribute("src")));
    await fallback.close();
    console.log(JSON.stringify({ browser: engine.name(), mobileMatteFallback: true, reducedMotionReleases: true }));
  } finally { await browser.close(); }
}
