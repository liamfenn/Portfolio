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
      await page.waitForTimeout(300);
      const nav = page.getByRole("navigation", { name: "Portfolio" });
      assert.equal(await nav.locator("a").count(), 3);
      assert.equal(await page.locator("#portfolio-work .portfolio-bio p").count(), 2);
      assert.equal(await page.locator("#portfolio-work").getByRole("link", { name: "Get in touch", exact: true }).getAttribute("href"), "mailto:info@fennell.cv");
      assert.equal(await page.locator(".feed-project-heading, .homepage-card details, .portfolio-agent-entry").count(), 0);
      const geometry = await page.evaluate(() => {
        const header = document.querySelector(".portfolio-header").getBoundingClientRect();
        const bio = document.querySelector("#portfolio-work .portfolio-bio").getBoundingClientRect();
        const feed = document.querySelector(".feed-projects").getBoundingClientRect();
        const cards = document.querySelectorAll(".homepage-card");
        const frame = document.querySelector('.portfolio-v4'), edge = getComputedStyle(frame, '::before');
        const contacts = document.querySelector('#portfolio-work .homepage-contact').getBoundingClientRect();
        const footer = document.querySelector('#portfolio-work .portfolio-footer-row').getBoundingClientRect();
        return { inset: bio.left - header.left, contactsLeft: contacts.left - header.left, contactsRight: header.right - contacts.right,
          footerLeft: footer.left - header.left, footerRight: header.right - footer.right,
          hairline: edge.content === 'none' ? 0 : parseFloat(edge.width), hairlineHeight: parseFloat(edge.height), frameHeight: frame.getBoundingClientRect().height,
          width: feed.width, bio: bio.width, identity: document.querySelector(".header-fill").getBoundingClientRect().right - header.left, introGap: bio.top - header.bottom, feedGap: feed.top - bio.bottom,
          tileGap: cards[1].getBoundingClientRect().top - cards[0].getBoundingClientRect().bottom, overflow: document.documentElement.scrollWidth > innerWidth };
      });
      assert.equal(geometry.width, width === 1440 ? 640 : width);
      assert.equal(geometry.inset, width === 1440 ? 12 : 0);
      assert.deepEqual([geometry.contactsLeft, geometry.contactsRight, geometry.footerLeft, geometry.footerRight], width === 1440 ? [12,12,12,12] : [0,0,0,0]);
      assert.equal(geometry.hairline, width === 1440 ? .5 : 0);
      if (width === 1440) assert.ok(Math.abs(geometry.hairlineHeight - geometry.frameHeight) < 1);
      assert.ok(Math.abs(geometry.bio - (width === 1440 ? geometry.identity - 12 : width - 24)) < 1);
      assert.equal(geometry.introGap, width === 1440 ? 44 : 32);
      assert.equal(geometry.feedGap, width === 1440 ? 44 : 32);
      assert.equal(geometry.tileGap, width === 1440 ? 8 : 4);
      assert.equal(geometry.overflow, false);
      await page.evaluate(() => { window.__media = [...document.querySelectorAll(".homepage-project-media")]; window.__homePlayer = document.querySelector("#portfolio-work .portfolio-player"); window.__homeFooter = document.querySelector("#portfolio-work footer"); });
      assert.equal(await page.locator(".homepage-card").count(), 11);
      await page.locator(".homepage-card-media-frame").first().evaluate(node => scrollTo({ top: scrollY + node.getBoundingClientRect().top, behavior: "instant" }));
      await page.waitForFunction(() => document.querySelector(".portfolio-header.is-over-images"));
      await page.waitForTimeout(700);
      assert.equal(await nav.isVisible(), false);
      assert.equal(await page.locator(".header-company").getAttribute("href"), "https://shop.com/");
      assert.equal(await page.locator(".header-period .sr-only").innerText(), "Q4 26");
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(400);
      await nav.getByRole("link", { name: "Info", exact: true }).click();
      await page.waitForURL(`${origin}/info`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      assert.equal(await page.locator("#portfolio-info").isVisible(), true);
      assert.equal(await page.locator("#portfolio-info .portfolio-bio p").count(), 4);
      assert.equal(await page.locator("#portfolio-info .portfolio-collections a").count(), 5);
      assert.equal(await page.locator("#portfolio-info footer").count(), 1);
      assert.equal(await page.locator("#portfolio-info .portfolio-listening").count(), 0);
      await page.waitForFunction(() => document.querySelector("#info-glyph-globe-slot .glyph-globe"));
      assert.equal(await page.locator("#portfolio-work .portfolio-player .player-brand").count(), 1);
      assert.equal(await page.locator("#portfolio-work footer").count(), 1);
      await page.getByRole("button", { name: "Open design controls", exact: true }).click();
      const infoLayout = page.getByRole("button", { name: "Use compact listening layout on Info", exact: true });
      assert.equal(await infoLayout.getAttribute("aria-pressed"), "false");
      await infoLayout.click();
      await page.waitForFunction(() => !document.querySelector(".glyph-globe"));
      assert.equal(await page.locator("#portfolio-info footer").count(), 0);
      assert.equal(await page.locator("#portfolio-info .portfolio-listening").count(), 1);
      assert.equal(await page.evaluate(() => window.__homePlayer === document.querySelector("#portfolio-work .portfolio-player") && window.__homeFooter === document.querySelector("#portfolio-work footer")), true, "The Info experiment preserves Home's player/footer nodes");
      const listening = await page.locator("#portfolio-info").evaluate(node => {
        const collection = node.querySelector(".portfolio-collections"), player = node.querySelector(".portfolio-player");
        const cover = collection.querySelector(".portfolio-collection-image").getBoundingClientRect(), album = player.querySelector(".homepage-album").getBoundingClientRect();
        const list = collection.getBoundingClientRect(), row = player.getBoundingClientRect();
        const blurb = node.querySelector(".portfolio-listening p").getBoundingClientRect();
        return { cover: cover.width, album: album.width, left: row.left - list.left, width: row.width - list.width,
          copyGap: player.querySelector(".player-track-copy").getBoundingClientRect().left - album.right,
          collectionGap: collection.querySelector(".portfolio-collection-title").getBoundingClientRect().left - cover.right,
          afterCollections: blurb.top > list.bottom && row.top > blurb.bottom };
      });
      assert.equal(listening.cover, width === 1440 ? 32 : 28);
      assert.equal(listening.album, listening.cover);
      assert.equal(listening.left, 0);
      assert.equal(listening.width, 0);
      assert.equal(listening.copyGap, listening.collectionGap);
      assert.equal(listening.afterCollections, true);
      const widths = () => page.locator("#portfolio-info").evaluate(node => [".portfolio-bio", ".portfolio-collections"].map(selector => node.querySelector(selector).getBoundingClientRect().width));
      assert.ok((await widths()).every(value => Math.abs(value - (width === 1440 ? geometry.bio : width - 24)) < 1));
      assert.equal(await page.locator("#portfolio-work footer, #portfolio-info footer").count(), 1);
      assert.equal(await page.locator(".portfolio-player.is-collection").count(), 1);
      assert.equal(await page.locator(".portfolio-player .player-brand").count(), 1);
      await infoLayout.click();
      assert.equal(await page.locator("#portfolio-info footer").count(), 1);
      await page.waitForFunction(() => document.querySelector("#info-glyph-globe-slot .glyph-globe"));
      if (width === 1440) {
        const toggle = page.getByRole("button", { name: "Use full-width page content", exact: true });
        assert.equal(await page.getByRole("button", { name: /600px|full-width Info/ }).count(), 0);
        await toggle.click();
        assert.deepEqual(await widths(), [628, 628]);
        await toggle.click();
        assert.ok((await widths()).every(value => Math.abs(value - geometry.bio) < 1));
        const lines = page.getByRole("button", { name: "Show hairlines on all pages", exact: true });
        assert.equal(await lines.getAttribute("aria-pressed"), "true");
        assert.equal(await page.locator(".portfolio-v4").evaluate(node => getComputedStyle(node, "::before").width), "0.5px");
        await lines.click();
        assert.equal(await page.locator(".portfolio-v4").evaluate(node => getComputedStyle(node, "::before").width), "0.5px");
        await lines.click();
        await nav.getByRole("link", { name: "Agents", exact: true }).click();
        await page.waitForURL(`${origin}/agents`);
        await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
        assert.equal(await page.locator(".agent-document").evaluate(node => node.getBoundingClientRect().width), 700);
        const agents = page.getByRole("button", { name: "Match Agents width to other pages", exact: true });
        await agents.click();
        await page.waitForFunction(() => document.querySelector('.portfolio-header').getBoundingClientRect().width === 640);
        assert.ok(Math.abs(await page.locator(".agent-document").evaluate(node => node.getBoundingClientRect().width) - (geometry.bio + 12)) < 1);
        await toggle.click();
        assert.equal(await page.locator(".agent-document").evaluate(node => node.getBoundingClientRect().width), 640);
        await toggle.click();
        await agents.click();
        assert.equal(await page.locator(".agent-document").evaluate(node => node.getBoundingClientRect().width), 700);
        await nav.getByRole("link", { name: "Info", exact: true }).click();
        await page.waitForURL(`${origin}/info`);
        await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
        await page.setViewportSize({ width: 393, height: 852 });
        assert.deepEqual(await widths(), [369, 369]);
        assert.equal(await toggle.isVisible(), false);
        await page.setViewportSize({ width: 1440, height: 852 });
        await page.waitForFunction(() => document.querySelector('.portfolio-header').getBoundingClientRect().width === 640);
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
      await nav.getByRole("link", { name: "Agents", exact: true }).click();
      await page.waitForURL(`${origin}/agents`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      assert.equal(await nav.locator('[aria-current="page"]').count(), 1);
      assert.equal(await page.locator(".header-company .sr-only").innerText(), "liam.md");
      await page.keyboard.press("ArrowRight");
      await page.waitForURL(`${origin}/`);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await nav.getByRole("link", { name: "Info", exact: true }).click();
      await page.waitForURL(`${origin}/info`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      assert.equal(await page.locator("#portfolio-info").evaluate(node => getComputedStyle(node).animationDuration), "0s");
      assert.equal(await page.evaluate(() => window.__media.every((node, index) => node === document.querySelectorAll(".homepage-project-media")[index])), true);
      assert.deepEqual(errors, []);
      await page.screenshot({ path: `/tmp/navigation-${engine.name()}-${width}.png` });
      console.log(JSON.stringify({ browser: engine.name(), width, geometry, retainedMedia: true, infoWidths: true, mobileSwipe: width === 393, botTab: true }));
      await page.close();
    }
    const noJs = await browser.newContext({ javaScriptEnabled: false });
    const page = await noJs.newPage();
    await page.goto(origin);
    assert.equal(await page.locator("#portfolio-work .portfolio-bio").isVisible(), true);
    assert.equal(await page.locator("#portfolio-work footer").isVisible(), true);
    await page.getByRole("link", { name: "Info", exact: true }).click();
    await page.waitForURL(`${origin}/info`);
    assert.equal(await page.locator("#portfolio-info footer").isVisible(), true);
    assert.equal(await page.locator("#portfolio-info .portfolio-player .player-brand").isVisible(), true);
    await page.getByRole("link", { name: "Agents", exact: true }).click();
    await page.waitForURL(`${origin}/agents`);
    assert.equal(await page.locator("#portfolio-md").isVisible(), true);
    await noJs.close();
  } finally { await browser.close(); }
}
