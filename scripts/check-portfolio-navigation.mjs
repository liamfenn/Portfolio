import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3011";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    for (const width of [1440, 393]) {
      const page = await browser.newPage({ viewport: { width, height: 852 }, hasTouch: width === 393 });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.route(/\.(?:mp4|webm|mov)(?:\?|$)/, route => route.abort());
      await page.goto(`${origin}/?inspect`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => document.querySelector('.feed-project-details[data-ready]'));
      const nav = page.getByRole("navigation", { name: "Portfolio" });
      assert.equal(await nav.locator("a").count(), 2);
      assert.equal(await page.locator("#portfolio-work .portfolio-bio, .homepage-card button").count(), 0);
      const geometry = await page.evaluate(() => {
        const header = document.querySelector(".portfolio-header").getBoundingClientRect();
        const feed = document.querySelector(".feed-projects").getBoundingClientRect();
        return { width: feed.width, gap: feed.top - header.bottom, overflow: document.documentElement.scrollWidth > innerWidth };
      });
      assert.equal(geometry.width, width === 1440 ? 700 : width);
      assert.equal(geometry.gap, width === 1440 ? 44 : 32);
      assert.equal(geometry.overflow, false);
      await page.evaluate(() => { window.__media = [...document.querySelectorAll(".homepage-project-media")]; });
      const headings = page.locator(".feed-project-heading");
      assert.equal(await headings.count(), 11);
      await headings.first().click();
      await page.waitForTimeout(250);
      assert.equal(await page.locator('.feed-project-details[data-expanded="true"]').count(), 1);
      assert.equal(await page.locator('.feed-project-details[data-expanded="true"] .project-focus-summary').isVisible(), true);
      assert.equal(await page.locator('.feed-project-details[data-expanded="true"] .feed-project-more .sr-only').innerText(), "- Less");
      await headings.nth(2).evaluate(node => scrollTo({ top: scrollY + node.getBoundingClientRect().top - 150, behavior: "instant" }));
      const anchored = await headings.nth(2).evaluate(async node => {
        const top = node.getBoundingClientRect().top;
        const samples = [];
        node.click();
        const start = performance.now();
        while (performance.now() - start < 300) {
          await new Promise(requestAnimationFrame);
          // Observe after all frame callbacks have applied the scroll compensation.
          await new Promise(resolve => setTimeout(resolve, 0));
          samples.push(node.getBoundingClientRect().top);
        }
        return { top, samples };
      });
      assert.ok(anchored.samples.every(top => Math.abs(top - anchored.top) < 1.5), JSON.stringify(anchored));
      assert.equal(await page.locator('.feed-project-details[open]').count(), 1);
      assert.equal(await page.locator('.feed-project-details[data-expanded="true"]').count(), 1);
      assert.equal(await page.locator('.feed-project-details[data-expanded="true"]').getAttribute("data-ready"), "true");
      assert.equal(await page.evaluate(() => document.documentElement.hasAttribute("data-feed-anchoring")), false);
      assert.equal(await page.evaluate(() => window.__media.every((node, index) => node === document.querySelectorAll(".homepage-project-media")[index])), true);
      await page.waitForFunction(() => document.querySelector(".portfolio-header.is-over-images"));
      assert.equal(await nav.isVisible(), true);
      assert.equal(await page.locator(".header-company").getAttribute("href"), "https://shop.com/");
      assert.match(await page.locator(".header-label").evaluate(node => getComputedStyle(node).fontFamily), /otto/i);
      await nav.getByRole("link", { name: "Info", exact: true }).click();
      await page.waitForURL(`${origin}/info`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      assert.equal(await page.locator("#portfolio-info").isVisible(), true);
      const widths = () => page.locator("#portfolio-info").evaluate(node => [".portfolio-bio", ".portfolio-collections"].map(selector => node.querySelector(selector).getBoundingClientRect().width));
      assert.deepEqual(await widths(), [width === 1440 ? 480 : width - 24, width === 1440 ? 480 : width - 24]);
      if (width === 1440) {
        await page.getByRole("button", { name: "Open design controls", exact: true }).click();
        const toggle = page.getByRole("button", { name: "Use full-width Info content on desktop" });
        await toggle.click();
        assert.deepEqual(await widths(), [700, 700]);
        await toggle.click();
        assert.deepEqual(await widths(), [480, 480]);
      }
      await nav.getByRole("link", { name: "Info", exact: true }).press("ArrowLeft");
      await page.waitForURL(`${origin}/`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      assert.equal(await nav.getByRole("link", { name: "Work", exact: true }).evaluate(node => getComputedStyle(node).outlineStyle), "none");
      if (width === 393) {
        const swipe = async (start, end) => page.locator(".portfolio-panels").evaluate((node, [start, end]) => {
          const dispatch = (type, x, active) => {
            const event = new Event(type, { bubbles: true });
            const point = { identifier: 1, target: node, clientX: x, clientY: 200 };
            Object.defineProperties(event, { touches: { value: active ? [point] : [] }, changedTouches: { value: [point] } });
            node.dispatchEvent(event);
          };
          dispatch("touchstart", start, true);
          dispatch("touchend", end, false);
        }, [start, end]);
        await swipe(290, 100);
        await page.waitForURL(`${origin}/info`);
        await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
        await swipe(100, 290);
        await page.waitForURL(`${origin}/`);
        await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      }
      await page.locator("#portfolio-work .portfolio-agent-entry").click();
      await page.waitForURL(`${origin}/agents`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      assert.equal(await nav.locator('[aria-current="page"]').count(), 0);
      assert.equal(await page.locator(".header-company .sr-only").innerText(), "liam.md");
      await page.keyboard.press("ArrowRight");
      await page.waitForURL(`${origin}/`);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await nav.getByRole("link", { name: "Info", exact: true }).click();
      await page.waitForURL(`${origin}/info`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      assert.equal(await page.locator("#portfolio-info").evaluate(node => getComputedStyle(node).animationDuration), "0s");
      assert.deepEqual(errors, []);
      await page.screenshot({ path: `/tmp/navigation-${engine.name()}-${width}.png` });
      console.log(JSON.stringify({ browser: engine.name(), width, geometry, accordionAnchoring: true, retainedMedia: true, infoWidths: true, mobileSwipe: width === 393, agentEntry: true }));
      await page.close();
    }
    const noJs = await browser.newContext({ javaScriptEnabled: false });
    const page = await noJs.newPage();
    await page.goto(origin);
    await page.locator(".feed-project-heading").first().click();
    assert.equal(await page.locator(".feed-project-details[open]").count(), 1);
    assert.equal(await page.locator(".feed-project-details[open] .project-focus-summary").isVisible(), true);
    await page.locator(".feed-project-heading").nth(1).click();
    assert.equal(await page.locator(".feed-project-details[open]").count(), 1);
    await page.locator(".portfolio-agent-entry").first().click();
    await page.waitForURL(`${origin}/agents`);
    assert.equal(await page.locator("#portfolio-md").isVisible(), true);
    await noJs.close();
  } finally { await browser.close(); }
}
