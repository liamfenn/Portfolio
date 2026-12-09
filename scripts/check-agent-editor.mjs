import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3010";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    for (const width of [1440, 393]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.route(/\.(?:mp4|webm|mov)(?:\?|$)/, route => route.abort());
      await page.goto(`${origin}/?inspect`);
      await page.evaluate(() => document.fonts.ready);
      const nav = page.getByRole("navigation", { name: "Portfolio" });
      await nav.getByRole("link", { name: ".md", exact: true }).click();
      await page.waitForURL(`${origin}/ai`);
      await page.waitForFunction(() => document.querySelector(".header-avatar .album-artwork-grid")?.children.length === 64);
      await page.waitForFunction(() => document.querySelectorAll(".header-avatar .album-artwork-grid").length === 0);
      const firstColor = await page.locator(".portfolio-avatar-artwork").getAttribute("data-agent-color");
      assert.match(firstColor, /^#[\dA-F]{6}$/i);
      assert.ok((await page.locator(".header-avatar .album-artwork-layer img").getAttribute("src")).startsWith("data:image/svg+xml,"));
      const avatarBefore = await page.locator(".header-avatar").screenshot();
      await page.waitForTimeout(2200);
      const avatarAfter = await page.locator(".header-avatar").screenshot();
      assert.equal(avatarBefore.equals(avatarAfter), false, "Bot eyes move or blink while resting");
      const row = page.locator(".agent-row").first();
      await row.hover();
      const appearance = await page.locator(".agent-document").evaluate(node => {
        const row = node.querySelector(".agent-row");
        const edge = getComputedStyle(node, "::before");
        return { border: edge.content === "none" ? "0px" : edge.width, borderColor: edge.backgroundColor, hover: getComputedStyle(row).backgroundColor, gutter: getComputedStyle(node.querySelector(".agent-row-number")).display };
      });
      assert.equal(appearance.gutter, width === 1440 ? "block" : "none");
      if (width === 1440) { assert.equal(appearance.border, "0.5px"); assert.equal(appearance.borderColor, "rgb(246, 248, 250)"); assert.equal(appearance.hover, "rgb(246, 248, 250)"); }
      else { assert.equal(appearance.border, "0px"); assert.equal(appearance.hover, "rgba(0, 0, 0, 0)"); }
      assert.equal(await page.locator("details.agent-project").count(), 11);
      assert.equal(await page.locator("details.agent-project[open]").count(), 0);
      assert.equal(await page.getByText("All media sizes", { exact: true }).count(), 0);
      await page.locator(".agent-project summary").first().click();
      assert.equal(await page.locator("details.agent-project[open]").count(), 1);
      assert.equal(await page.getByText(/Explored exposing search throughout Shop/).first().isVisible(), true);
      assert.equal(await page.locator(".agent-project[open]").getByRole("link", { name: "Video", exact: true }).count(), 1);
      await page.locator(".agent-project summary").first().click();
      await page.screenshot({ path: `/tmp/agent-editor-${engine.name()}-${width}.png` });
      await page.getByRole("button", { name: "Open design controls", exact: true }).click();
      const mono = page.getByRole("button", { name: "Use Geist Mono for the .md tab" });
      await mono.click();
      assert.match(await nav.getByRole("link", { name: ".md", exact: true }).evaluate(node => getComputedStyle(node).fontFamily), /geist/i);
      await mono.click();
      assert.match(await nav.getByRole("link", { name: ".md", exact: true }).evaluate(node => getComputedStyle(node).fontFamily), /otto/i);
      await page.getByRole("button", { name: "Use consistent 4px tab spacing" }).click();
      await page.waitForTimeout(450);
      const gaps = await page.locator(".portfolio-header").evaluate(header => {
        const nav = header.querySelector(".header-tabs"), fill = header.querySelector(".header-fill");
        const links = [...nav.querySelectorAll("a")];
        const boxes = links.map(link => link.getBoundingClientRect());
        return { identity: nav.getBoundingClientRect().left - fill.getBoundingClientRect().right, gap: getComputedStyle(nav).gap,
          probes: boxes.slice(0, -1).map((box, index) => ({ x: (box.right + boxes[index + 1].left) / 2, y: box.top + box.height / 2 })) };
      });
      assert.ok(Math.abs(gaps.identity - 4) < 0.6, JSON.stringify(gaps));
      assert.equal(gaps.gap, "4px");
      for (const point of gaps.probes) {
        await page.mouse.move(point.x, point.y);
        assert.equal(await page.evaluate(({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest(".header-tabs a")), point), true, "Inter-tab space belongs to a link hit area");
      }
      const capture = async name => {
        await page.evaluate(() => {
          window.__modeFrames = [];
          const sample = () => {
            const node = document.querySelector('.portfolio-panel[data-active="true"]');
            const style = getComputedStyle(node), matrix = new DOMMatrixReadOnly(style.transform);
            window.__modeFrames.push({ opacity: Number(style.opacity), scale: matrix.a, x: matrix.e, filter: style.filter });
            window.__modeFrame = requestAnimationFrame(sample);
          };
          sample();
        });
        await nav.getByRole("link", { name, exact: true }).click();
        await page.waitForTimeout(300);
        return page.evaluate(() => { cancelAnimationFrame(window.__modeFrame); return window.__modeFrames; });
      };
      const transition = page.getByRole("button", { name: "Toggle page transition mode" });
      assert.equal(await transition.getAttribute("data-page-transition"), "surface");
      const surface = await capture("Info");
      assert.ok(surface.some(frame => frame.opacity > 0 && frame.opacity < 1 && frame.scale < 1 && frame.filter !== "none"));
      assert.ok(surface.every(frame => Math.abs(frame.x) < 0.001), "Surface mode never slides");
      await transition.click();
      assert.equal(await transition.getAttribute("data-page-transition"), "slide");
      await page.waitForTimeout(200);
      const slide = await capture(".md");
      assert.ok(slide.some(frame => Math.abs(frame.x) > 1), "Slide mode has visible travel");
      assert.ok(slide.every(frame => frame.opacity === 1 && frame.scale === 1 && frame.filter === "none"), "Slide mode has no surface effects");
      await page.waitForTimeout(350);
      const secondColor = await page.locator(".portfolio-avatar-artwork").getAttribute("data-agent-color");
      assert.notEqual(secondColor, firstColor, "Each visit picks a fresh palette color");
      await transition.click();
      assert.equal(await transition.getAttribute("data-page-transition"), "surface");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForTimeout(350);
      const botSource = await page.locator(".header-avatar .album-artwork-layer img").getAttribute("src");
      assert.equal(decodeURIComponent(botSource).includes("@keyframes"), false, "Reduced motion uses a still face");
      assert.equal(await page.locator(".portfolio-avatar-artwork").getAttribute("data-agent-color"), secondColor);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ browser: engine.name(), width, appearance, avatarSwapAndMotion: true, randomVisits: true, nesting: true, debugModes: true, gapHitAreas: true, reducedMotion: true }));
      await page.close();
    }
  } finally { await browser.close(); }
}
