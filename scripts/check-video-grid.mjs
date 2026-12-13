// Optional browser QA, using the same Playwright tooling as the capture scripts.
// Start npm run dev; then PLAYWRIGHT_BROWSERS_PATH=<cache> node scripts/check-video-grid.mjs [origin]
import assert from "node:assert/strict";
import { webkit } from "playwright-core";
import sharp from "sharp";

const origin = process.argv[2] ?? "http://localhost:3001";
const browser = await webkit.launch({ headless: true });
const snapshots = page => page.locator("video").evaluateAll(videos => videos.map(video => ({
  src: video.getAttribute("src"), playing: !video.paused, state: video.dataset.playback,
  ready: video.dataset.frameReady, width: video.videoWidth, time: video.currentTime,
  top: video.getBoundingClientRect().top,
  visible: video.getBoundingClientRect().bottom > 0 && video.getBoundingClientRect().top < innerHeight,
})));
try {
  for (const width of process.env.VIDEO_CHECK_FALLBACKS_ONLY ? [] : [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const errors = [];
    // The dev-only Agentation overlay polls its own local server, unrelated to media.
    page.on("pageerror", error => { if (!error.message.includes("localhost:4747")) errors.push(error.message); });
    await page.addInitScript(() => {
      window.__videoStats = { maxLoading: 0, maxPlaying: 0, firstFrameMs: null };
      setInterval(() => {
        const videos = [...document.querySelectorAll("video")];
        if (window.__videoStats.firstFrameMs === null && videos.some(video => video.dataset.frameReady === "true")) window.__videoStats.firstFrameMs = Math.round(performance.now());
        window.__videoStats.maxLoading = Math.max(window.__videoStats.maxLoading, videos.filter(video => video.dataset.playback === "loading").length);
        window.__videoStats.maxPlaying = Math.max(window.__videoStats.maxPlaying, videos.filter(video => !video.paused).length);
      }, 25);
    });
    await page.goto(`${origin}/dev/video-lab`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector('video[data-frame-ready="true"]'));
    await page.waitForTimeout(1200);
    const initial = await snapshots(page);
    assert.equal(initial.length, 12);
    const visible = initial.filter(video => video.visible).length;
    assert.ok(initial.filter(video => video.playing).length <= visible);
    // Visible clips plus VIDEO_POLICY.upcoming (2) tiles ahead of the scroll.
    assert.ok(initial.filter(video => video.src).length <= visible + 2);
    assert.ok(initial.some(video => !video.src));
    if (width <= 640) {
      await page.locator(".project-grid").evaluate(grid => grid.style.setProperty("--project-mobile-columns", "2"));
      await page.waitForFunction(() => {
        const visible = [...document.querySelectorAll("video")].filter(video => {
          const box = video.getBoundingClientRect();
          return box.bottom > 0 && box.top < innerHeight;
        });
        return visible.length > 3 && visible.every(video => !video.paused && video.currentTime > 0);
      });
      await page.locator(".project-grid").evaluate(grid => grid.style.removeProperty("--project-mobile-columns"));
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => [...document.querySelectorAll("video")].every(video => !video.hasAttribute("src")));
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForFunction(() => document.querySelector('video[data-frame-ready="true"]'));
    await page.getByRole("button", { name: "6 columns", exact: true }).click();
    if (width > 640) {
      await page.waitForFunction(() => {
        const visible = [...document.querySelectorAll("video")].filter(video => {
          const box = video.getBoundingClientRect();
          return box.bottom > 0 && box.top < innerHeight;
        });
        return visible.length > 4 && visible.every(video => !video.paused && video.currentTime > 0);
      });
    }
    await page.getByRole("button", { name: "Prioritize video 12", exact: true }).hover();
    await page.waitForFunction(() => document.querySelectorAll("video")[11].dataset.frameReady === "true");
    // Clips that already played before scrolling away; tiles skipped over were never loaded.
    const played = (await snapshots(page)).map(video => video.ready === "true");
    await page.getByRole("button", { name: "1 columns", exact: true }).click();
    const last = page.locator("video").last();
    await last.scrollIntoViewIfNeeded();
    await page.waitForFunction(expected => document.querySelectorAll("video")[11].videoWidth === expected && document.querySelectorAll("video")[11].dataset.frameReady === "true", width <= 640 ? 800 : 1600);
    await page.waitForTimeout(16_000);
    // Loaded clips stay attached while offscreen (up to VIDEO_POLICY.retain), so returning never reloads.
    // A load interrupted by the column change may release, so allow one.
    const after = await snapshots(page), far = after.filter((video, index) => !video.visible && played[index]);
    assert.ok(after.filter(video => !video.visible).every(video => !video.playing), "offscreen clips pause");
    assert.ok(far.filter(video => video.src).length >= far.length - 1, `offscreen played clips stay attached: ${JSON.stringify(far.map(video => [video.state, video.width]))}`);
    await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, value: true }); document.dispatchEvent(new Event("visibilitychange")); });
    assert.ok((await snapshots(page)).every(video => !video.playing), "a background tab pauses every clip and keeps its sources");
    await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event("visibilitychange")); });
    await page.waitForFunction(() => document.querySelector('video[data-frame-ready="true"]'));
    // Check the actual rendered edge at fractional scroll positions, not just encoded pixels.
    for (const offset of [0, 0.5, -0.5, 7.25]) {
      await page.evaluate(y => window.scrollBy(0, y), offset);
      const wrapper = page.locator(".project-preview-media").last();
      const png = await wrapper.screenshot({ animations: "disabled" });
      const { data } = await sharp(png).extract({ left: 0, top: 0, width: 100, height: 2 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      assert.ok(Math.min(...data) > 150, "unexpected dark seam on the video's top edge");
    }
    const stats = await page.evaluate(() => ({ ...window.__videoStats,
      frames: [...document.querySelectorAll("video")].filter(video => !video.paused).map(video => {
        const quality = video.getVideoPlaybackQuality();
        return { total: quality.totalVideoFrames, dropped: quality.droppedVideoFrames };
      }),
    }));
    assert.ok(stats.maxLoading <= 2, JSON.stringify(stats));
    assert.ok(stats.maxPlaying <= 12, JSON.stringify(stats));
    assert.deepEqual(errors, []);
    console.log(`${width}px: twelve clips, priority, resizing, release, background policy, and clean edges`, stats);
    await context.close();
  }
  for (const mode of ["reduced-motion", "save-data", "slow-connection", "no-js", "blocked", "failed"]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: mode === "reduced-motion" ? "reduce" : "no-preference", javaScriptEnabled: mode !== "no-js" });
    const page = await context.newPage();
    let mediaRequests = 0;
    page.on("request", request => { if (request.url().includes(".mp4")) mediaRequests++; });
    if (mode === "save-data") await page.addInitScript(() => { const connection = new EventTarget(); connection.saveData = true; Object.defineProperty(navigator, "connection", { value: connection }); });
    if (mode === "slow-connection") await page.addInitScript(() => { const connection = new EventTarget(); connection.effectiveType = "2g"; Object.defineProperty(navigator, "connection", { value: connection }); });
    if (mode === "blocked") await page.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("Test autoplay denial", "NotAllowedError")); });
    if (mode === "failed") await page.route("**/*.mp4*", route => route.abort());
    await page.goto(`${origin}/dev/video-lab`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2500);
    const videos = await snapshots(page);
    assert.equal(videos.length, 12);
    assert.ok(videos.every(video => !video.playing && video.ready !== "true"));
    if (["reduced-motion", "save-data", "slow-connection", "no-js"].includes(mode)) assert.equal(mediaRequests, 0);
    else {
      assert.ok(videos.some(video => video.state === (mode === "blocked" ? "blocked" : "error")));
      const before = mediaRequests;
      await page.waitForTimeout(1500);
      assert.equal(mediaRequests, before, "retries must stop");
    }
    console.log(`${mode}: poster fallback verified (${mediaRequests} media requests)`);
    await context.close();
  }
} finally { await browser.close(); }
