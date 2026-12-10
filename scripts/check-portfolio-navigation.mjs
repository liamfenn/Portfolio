import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3002";
for (const engine of [chromium, webkit].filter(engine => !process.env.NAV_BROWSER || engine.name() === process.env.NAV_BROWSER)) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    for (const width of [1440, 393].filter(width => !process.env.NAV_WIDTH || width === Number(process.env.NAV_WIDTH))) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      const hoveredCompanies = new Set();
      await page.context().route(/^https:\/\/(?:shop\.com|milktooth\.studio)\/?$/, route => route.fulfill({ contentType: "text/html", body: "Company link destination" }));
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(`${origin}/?inspect=off`, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => document.querySelector(".header-tabs")?.offsetWidth > 0);
      await page.waitForTimeout(400);
      const geometry = await page.evaluate(() => {
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        const bio = box("#portfolio-work .portfolio-bio");
        const feed = box(".feed-projects");
        const header = box(".portfolio-header");
        const intro = box("#portfolio-work .portfolio-intro");
        const first = box(".homepage-card");
        return {
          feed: feed.width, bio: bio.width, header: header.width,
          headerGap: intro.top - header.bottom, feedGap: first.top - intro.bottom,
          overflow: document.documentElement.scrollWidth > innerWidth,
          mediaCount: document.querySelectorAll(".homepage-project-media").length,
        };
      });
      assert.equal(geometry.feed, width === 1440 ? 700 : width);
      assert.equal(geometry.bio, width === 1440 ? 480 : width - 24);
      assert.equal(geometry.headerGap, width === 1440 ? 44 : 32);
      assert.equal(geometry.feedGap, width === 1440 ? 44 : 32);
      assert.equal(geometry.overflow, false);
      assert.equal(await page.locator(".feed-toolbar, .homepage-card button, .project-focus-root").count(), 0);
      const avatar = page.locator(".header-avatar img");
      assert.equal(await avatar.evaluate(image => image.complete && image.naturalWidth > 0), true);
      await page.evaluate(() => { window.__portfolioMedia = [...document.querySelectorAll(".homepage-project-media")]; });
      const cards = page.locator(".homepage-card");
      for (let index = 0; index < await cards.count(); index++) {
        const card = cards.nth(index);
        let expected = await card.evaluate(node => ({ company: node.dataset.company, label: node.dataset.projectLabel }));
        await card.evaluate(node => window.scrollTo({ top: scrollY + node.getBoundingClientRect().top, behavior: "instant" }));
        // On a tall mobile viewport the final tile can remain below the bar even at the page's scroll limit.
        const reachedBar = await card.evaluate(node => node.getBoundingClientRect().top <= document.querySelector(".portfolio-header").getBoundingClientRect().bottom);
        if (!reachedBar) expected = await cards.nth(index - 1).evaluate(node => ({ company: node.dataset.company, label: node.dataset.projectLabel }));
        try {
          await page.waitForFunction(expected => document.querySelector(".header-company > span:last-child")?.textContent === expected.company, expected);
          await page.waitForFunction(expected => document.querySelector(".header-project-detail > span:last-child")?.textContent === expected.label, expected);
        } catch (error) {
          console.error(error);
          await page.screenshot({ path: "/tmp/portfolio-navigation-failure.png" }).catch(() => {});
          console.error({ index, expected, actual: await page.locator(".portfolio-header").innerText(), position: await page.evaluate(() => ({ scrollY, height: innerHeight, documentHeight: document.documentElement.scrollHeight })) });
          throw error;
        }
        await page.waitForTimeout(400);
        assert.equal(await page.locator(".header-label").evaluate(node => getComputedStyle(node).gap), "12px");
        const companyLink = page.locator(".header-label").getByRole("link", { name: expected.company, exact: true });
        assert.equal(await companyLink.getAttribute("href"), expected.company === "Shop" ? "https://shop.com/" : "https://milktooth.studio");
        assert.equal(await companyLink.getAttribute("target"), "_blank");
        assert.equal(await companyLink.getAttribute("rel"), "noreferrer");
        if (width === 1440 && !hoveredCompanies.has(expected.company)) {
          await companyLink.hover();
          if (await page.evaluate(() => Boolean(globalThis.Highlight && CSS.highlights))) {
            await page.waitForFunction(() => document.querySelector("a.header-company")?.hasAttribute("data-link-glitch-active"));
          }
          hoveredCompanies.add(expected.company);
        }
        await card.locator(".homepage-card-media-frame").click({ position: { x: 20, y: 100 } });
        assert.equal(await page.getByRole("dialog").count(), 0);
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(500);
      assert.equal(await page.locator(".header-company > span:last-child").innerText(), "Liam Fennell");
      assert.equal(await page.getByRole("link", { name: "Work", exact: true }).getAttribute("aria-current"), "page");
      await page.getByRole("link", { name: "Info", exact: true }).click();
      await page.waitForTimeout(300);
      assert.equal(await page.locator("#portfolio-work").isVisible(), false);
      assert.equal(await page.locator("#portfolio-info").isVisible(), true);
      assert.equal(await page.locator("#portfolio-info .portfolio-bio p").count(), 6);
      assert.equal(await page.locator("#portfolio-info .portfolio-player, #portfolio-info .portfolio-footer").count(), 2);
      assert.equal(await page.locator(".feed-projects video").evaluateAll(videos => videos.every(video => video.paused)), true);
      await page.getByRole("link", { name: "Info", exact: true }).press("ArrowLeft");
      await page.waitForTimeout(300);
      assert.equal(await page.getByRole("link", { name: "Work", exact: true }).evaluate(node => node === document.activeElement), true);
      assert.equal(await page.evaluate(() => window.__portfolioMedia.every((node, index) => node === document.querySelectorAll(".homepage-project-media")[index])), true);
      await page.getByRole("link", { name: "Work", exact: true }).press("End");
      await page.waitForURL("**/ai");
      await page.getByRole("link", { name: ".md", exact: true }).press("Home");
      await page.getByRole("link", { name: "Info", exact: true }).click();
      await page.getByRole("link", { name: "Work", exact: true }).click();
      await page.waitForTimeout(300);
      assert.equal(await page.locator("#portfolio-work").isVisible(), true);
      assert.equal(await page.locator("#portfolio-info").isVisible(), false);
      // Sample the actual highlight movement: it must progress monotonically and land without a spring overshoot.
      const samples = await page.evaluate(async () => {
        const highlight = document.querySelector(".header-tab-highlight");
        const left = () => highlight.getBoundingClientRect().left;
        const positions = [left()];
        document.querySelector('[data-tab="info"]').click();
        const start = performance.now();
        while (performance.now() - start < 300) {
          await new Promise(requestAnimationFrame);
          positions.push(left());
        }
        return positions;
      });
      assert.ok(samples.some(value => value > samples[0] + 1 && value < samples.at(-1) - 1), "Highlight has intermediate frames");
      assert.ok(samples.every((value, index) => !index || value >= samples[index - 1] - 0.1), "Highlight never bounces backward");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.getByRole("link", { name: "Work", exact: true }).click();
      await page.waitForTimeout(50);
      const reduced = await page.locator("#portfolio-work").evaluate(node => ({ duration: getComputedStyle(node).animationDuration, opacity: getComputedStyle(node).opacity }));
      assert.equal(reduced.duration, "0s");
      assert.equal(reduced.opacity, "1");
      assert.equal(await page.locator("#portfolio-info").isVisible(), false);
      // Open external destinations after reduced motion releases the native decoders, keeping popup checks independent of playback.
      if (width === 1440) {
        for (const company of ["Shop", "Milk Tooth"]) {
          await page.locator(`.homepage-card[data-company="${company}"]`).first().evaluate(node => scrollTo({ top: scrollY + node.getBoundingClientRect().top, behavior: "instant" }));
          const link = page.locator(".header-label").getByRole("link", { name: company, exact: true });
          await link.waitFor({ state: "visible" });
          const opened = page.waitForEvent("popup");
          await link.click();
          const popup = await opened;
          await popup.waitForURL(/^https:\/\/(?:shop\.com|milktooth\.studio)\//, { waitUntil: "domcontentloaded" });
          assert.equal(new URL(popup.url()).origin, company === "Shop" ? "https://shop.com" : "https://milktooth.studio");
          await popup.close();
          await page.bringToFront();
        }
        await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      }
      await page.screenshot({ path: `/tmp/portfolio-navigation-${engine.name()}-${width}.png` });
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ browser: engine.name(), width, geometry, projectHeaders: await cards.count(), tabs: true, noBounce: true, mediaRetention: true, reducedMotion: true }));
      await page.close();
    }
  } finally { await browser.close(); }
}
