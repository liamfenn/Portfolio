import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3011";
const legacy = await fetch(`${origin}/info`, { redirect: "manual" });
assert.equal(legacy.status, 308);
assert.equal(new URL(legacy.headers.get("location"), origin).pathname, "/");
assert.doesNotMatch(await (await fetch(`${origin}/sitemap.xml`)).text(), /\/info</);

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    for (const width of [1440, 393]) {
      const page = await browser.newPage({ viewport: { width, height: 852 }, hasTouch: width === 393 });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(`${origin}/?inspect=off`);
      await page.evaluate(() => document.fonts.ready);
      const mobile = width <= 640;
      const shot = name => page.screenshot({ path: `/tmp/portfolio-${name}-${engine.name()}-${width}.png` });
      const settle = () => page.waitForFunction(() => document.querySelector(".portfolio-panels")?.dataset.phase === "idle");
      await page.waitForTimeout(300);
      const nav = page.getByRole("navigation", { name: "Portfolio" });
      assert.equal(await nav.locator("a[href]").count(), 1, "At rest only the bot links");
      assert.equal(await page.locator("#portfolio-work .portfolio-bio p").count(), 3, "Role, approach and contact are real paragraphs");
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
      const bot = nav.getByRole("link", { name: "Agents" });
      // The bot flips pages and is named for its destination, so on Agents it is the Home link.
      const home = nav.getByRole("link", { name: "Home" });
      const botControl = nav.locator(".header-bot");
      const activate = link => mobile ? link.tap() : link.click();
      const surface = locator => locator.evaluate(node => getComputedStyle(node).backgroundColor);
      assert.equal(await surface(bot), "rgb(255, 255, 255)");
      assert.equal(await surface(nav.locator(".header-fill")), "rgb(246, 248, 250)");
      assert.equal(geometry.bio, mobile ? width - 24 : 592);
      const intro = page.locator(".portfolio-bio");
      const introParts = await intro.locator("p").allInnerTexts();
      assert.match(introParts[1], /^I’m a minimalist\. I thrive on .*novel interaction patterns\.$/);
      assert.equal(introParts.length, 3, "Role, approach and contact");
      // Body copy wraps with pretty where the engine supports it; older WebKit falls back to normal wrapping.
      if (await page.evaluate(() => CSS.supports("text-wrap", "pretty"))) assert.deepEqual(await page.locator(".portfolio-bio p, .portfolio-quote p").evaluateAll(nodes => [...new Set(nodes.map(node => getComputedStyle(node).textWrapStyle))]), ["pretty"]);
      assert.equal(await intro.locator('a[href*="cosmos.so"]').count(), 0, "Home no longer lists the collections");
      assert.equal(await page.locator(".homepage-card").count(), 11);
      assert.equal(await page.locator(".feed-projects > *").count(), 11);
      assert.equal(await page.locator(".portfolio-feed + .portfolio-quote + .portfolio-endmatter").count(), 1);
      const checkMobileEdge = async () => {
        if (!mobile) return;
        const edge = await nav.evaluate(bar => {
          const bounds = bar.getBoundingClientRect();
          const controls = [...bar.querySelectorAll(".header-avatar, .header-bot, .header-identity[href]")]
            .filter(node => !node.closest("[inert]") && node.checkVisibility({ visibilityProperty: true }));
          return controls.map(node => {
            const box = node.getBoundingClientRect();
            const target = getComputedStyle(node, "::before");
            const hit = document.elementFromPoint(box.left + box.width / 2, bounds.top - 1);
            return [bounds.top, box.top + parseFloat(target.top), parseFloat(target.height), bar.contains(hit)];
          });
        });
        assert.ok(edge.length);
        for (const target of edge) assert.deepEqual(target, [5, 5, 44, false]);
      };
      await checkMobileEdge();
      await shot("intro");
      const checkBar = async (top, collapsed) => {
        await page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), top);
        await page.waitForFunction(expected => document.querySelector(".portfolio-header").hasAttribute("data-collapsed") === expected, collapsed);
        await nav.evaluate(node => Promise.all(node.getAnimations().map(animation => animation.finished)));
        const box = await nav.boundingBox();
        assert.equal(box.width, mobile ? width - 24 : collapsed ? 592 : 640);
        assert.equal(box.x, (width - box.width) / 2);
      };
      const gridStart = await nav.evaluate(node => document.querySelector(".homepage-card").getBoundingClientRect().top - node.getBoundingClientRect().bottom + scrollY);
      await checkBar(gridStart - 1, false);
      await checkBar(gridStart, true);
      assert.ok(await nav.locator(".header-period").isVisible());
      await checkMobileEdge();
      await shot("work-collapsed");
      await checkBar(gridStart - 1, false);
      const quote = page.locator(".portfolio-quote");
      await quote.scrollIntoViewIfNeeded();
      const metrics = await page.evaluate(() => {
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        const cards = [...document.querySelectorAll(".homepage-card")].map(node => node.getBoundingClientRect());
        const quote = box(".portfolio-quote"), quoteText = (() => { const range = document.createRange(); range.selectNodeContents(document.querySelector(".portfolio-quote")); return range.getBoundingClientRect(); })(), intro = box(".portfolio-bio");
        const contacts = box(".homepage-contact"), player = box(".portfolio-player"), footer = box(".portfolio-footer-row");
        // Text lines only: a range over the wrapper would also return each paragraph's own box.
        const lines = [...new Set([...document.querySelectorAll(".portfolio-bio p")].flatMap(paragraph => { const range = document.createRange(); range.selectNodeContents(paragraph); return [...range.getClientRects()]; }).filter(rect => rect.width > 0).map(rect => Math.round(rect.top)))].sort((a, b) => a - b);
        return {
          intro: lines.slice(1).map((top, index) => top - lines[index]),
          quoteText: [quoteText.left - quote.left, quote.right - quoteText.right, quoteText.top - quote.top, quote.bottom - quoteText.bottom],
          quoteFill: getComputedStyle(document.querySelector(".portfolio-quote")).backgroundColor,
          projectGaps: cards.slice(1).map((card, index) => card.top - cards[index].bottom),
          insets: [quote.left - cards[0].left, cards[0].right - quote.right],
          quoteGap: quote.top - cards.at(-1).bottom,
          end: [contacts.top - quote.bottom, player.top - contacts.bottom, footer.top - player.bottom],
          player: player.width,
        };
      });
      // Blank lines separate the intro's parts, so every step is one or two lines of body leading.
      const leading = mobile ? 18 : 20;
      assert.ok(metrics.intro.every(step => step === leading || step === leading * 2), JSON.stringify(metrics.intro));
      assert.equal(metrics.intro.filter(step => step === leading * 2).length, 2);
      assert.deepEqual(metrics.projectGaps, Array(10).fill(mobile ? 4 : 8));
      // The quote's fill spans the frame on desktop and the screen on mobile, with 12px padding so its text lines up with the intro.
      assert.deepEqual(metrics.quoteText.slice(0, 1).concat(metrics.quoteText.slice(2)), [12, 12, 12]);
      assert.ok(metrics.quoteText[1] >= 12);
      assert.equal(metrics.quoteFill, "rgb(246, 248, 250)");
      assert.deepEqual(metrics.insets, [0, 0]);
      // The quote closes the project list with the same gap the projects use, then a section gap to the contacts.
      assert.equal(metrics.quoteGap, mobile ? 4 : 8);
      assert.deepEqual(metrics.end, Array(3).fill(mobile ? 32 : 44));
      assert.equal(metrics.player, mobile ? width - 24 : 640);
      await checkBar(await page.evaluate(() => scrollY), true);
      assert.match((await quote.innerText()).trim(), /^.+\n+(Dieter Rams|John Pawson|Naoto Fukasawa|Kenya Hara|Shiro Kuramata|Jasper Morrison|Michael Anastassiades)(, \d{4})?$/);
      await page.waitForTimeout(500);
      await shot("references");
      // A short viewport lets the final project scroll fully past the bar.
      await page.setViewportSize({ width, height: 480 });
      const gridEnd = await nav.evaluate(node => document.querySelector(".feed-projects").getBoundingClientRect().bottom - node.getBoundingClientRect().bottom + scrollY);
      await checkBar(gridEnd - 1, true);
      await checkBar(gridEnd, false);
      await page.setViewportSize({ width, height: 852 });
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(400);
      await page.evaluate(() => { window.__media = [...document.querySelectorAll(".homepage-project-media")]; });
      if (mobile) await swipe(290, 100);
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(300);
      assert.equal(new URL(page.url()).pathname, "/");
      await activate(bot);
      await page.waitForURL(`${origin}/agents`);
      await settle();
      assert.equal(await botControl.getAttribute("data-selected"), "true");
      assert.equal(await botControl.getAttribute("href"), "/");
      // The selected bot's eye-color tint is translucent, so the button under it shows the page fill rather than the gray.
      assert.equal(await surface(botControl), "rgb(255, 255, 255)");
      await nav.locator(".header-fill").evaluate(node => Promise.all(node.getAnimations().map(animation => animation.finished)));
      assert.equal(await surface(nav.locator(".header-fill")), "rgb(246, 248, 250)");
      assert.equal(await page.locator(".header-identity .sr-only").innerText(), "liam.md");
      assert.equal(await nav.locator(".header-label a[href]").count(), 0, "liam.md is a label, not a link");
      assert.equal((await page.locator(".agent-document").boundingBox()).width, mobile ? width : 640);
      assert.equal((await nav.boundingBox()).width, metrics.player);
      await shot("reader");
      await checkBar(1, false);
      await checkBar(0, false);
      if (!mobile) {
        // Either side of the 640px breakpoint, the Agents bar keeps 12px gutters until the frame reaches 640px.
        for (const boundary of [640, 641, width]) {
          await page.setViewportSize({ width: boundary, height: 852 });
          assert.equal((await nav.boundingBox()).width, Math.min(boundary - 24, 640));
        }
      }
      if (mobile) await swipe(100, 290);
      await page.keyboard.press("ArrowLeft");
      await page.waitForTimeout(300);
      assert.equal(new URL(page.url()).pathname, "/agents");
      // Agents keeps its resting bar while scrolling, so the bot stays reachable.
      await checkBar(250, false);
      const resting = await nav.evaluate(bar => ({
        avatar: getComputedStyle(bar.querySelector(".header-avatar")).opacity, bot: getComputedStyle(bar.querySelector(".header-bot")).opacity,
        condensed: bar.classList.contains("is-over-images"), period: getComputedStyle(bar.querySelector(".header-period")).opacity,
      }));
      assert.deepEqual(resting, { avatar: "1", bot: "1", condensed: false, period: "0" });
      assert.equal(await page.locator(".header-identity .sr-only").innerText(), "liam.md");
      await checkMobileEdge();
      await shot("reader-scrolled");
      await activate(home);
      await page.waitForURL(`${origin}/`);
      await settle();
      assert.ok(await page.evaluate(() => window.__media.every((node, index) => node === document.querySelectorAll(".homepage-project-media")[index])));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await bot.press("Enter");
      await page.waitForURL(`${origin}/agents`);
      await activate(home);
      await page.waitForURL(`${origin}/`);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ browser: engine.name(), width, metrics }));
      await page.close();
    }
    const debug = await browser.newPage({ viewport: { width: 1440, height: 852 } });
    await debug.goto(`${origin}/?inspect`);
    await debug.getByRole("button", { name: "Open design controls" }).click();
    const toggle = debug.getByRole("button", { name: "Full-width bar" });
    const checkEdges = async () => {
      const visible = await debug.locator(".portfolio-header").evaluate(bar => {
        const frame = bar.closest(".portfolio-v4");
        return ["::before", "::after"].every(side => {
          const edge = getComputedStyle(frame, side);
          return edge.width === "0.5px" && Number(edge.zIndex) > Number(getComputedStyle(bar).zIndex) && edge.pointerEvents === "none";
        });
      });
      assert.ok(visible, "Both hairlines must paint above the header without blocking taps");
    };
    await checkEdges();
    assert.equal(await toggle.getAttribute("aria-pressed"), "false");
    const barWidth = width => debug.waitForFunction(expected => document.querySelector(".portfolio-header").getBoundingClientRect().width === expected, width);
    await debug.evaluate(() => scrollTo(0, 500));
    await barWidth(592);
    await toggle.click();
    await barWidth(640);
    await checkEdges();
    assert.ok(await debug.locator(".header-period").isVisible());
    await debug.evaluate(() => scrollTo(0, 0));
    await debug.locator(".header-bot").click();
    await debug.waitForURL(`${origin}/agents`);
    await debug.waitForFunction(() => document.querySelector(".portfolio-panels").dataset.phase === "idle");
    await debug.evaluate(() => scrollTo(0, 250));
    await debug.waitForTimeout(450);
    assert.equal(await toggle.getAttribute("aria-pressed"), "true");
    assert.equal((await debug.locator(".portfolio-header").boundingBox()).width, 640);
    await checkEdges();
    await toggle.click();
    await debug.waitForTimeout(450);
    assert.equal((await debug.locator(".portfolio-header").boundingBox()).width, 640, "Agents stays full width with the toggle off");
    await debug.reload();
    await debug.waitForSelector("html[data-inspector-mode]");
    await debug.keyboard.press("h");
    assert.equal(await toggle.getAttribute("aria-pressed"), "false");
    await debug.setViewportSize({ width: 393, height: 852 });
    assert.ok(await toggle.isHidden());
    await debug.close();

    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto(origin);
    await page.locator(".header-bot").click();
    await page.waitForURL(`${origin}/agents`);
    assert.ok(await page.locator("#portfolio-md").isVisible());
    await page.locator(".header-bot").click();
    await page.waitForURL(`${origin}/`);
    assert.ok(await page.locator(".portfolio-quote").isVisible());
    await page.close();
  } finally { await browser.close(); }
}
