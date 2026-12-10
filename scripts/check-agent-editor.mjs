import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3010";
async function changedColor(read, previous) {
  const start = Date.now();
  while (Date.now() - start < 4200) {
    const color = await read();
    if (color && color !== previous) return color;
    await new Promise(resolve => setTimeout(resolve, 80));
  }
  assert.fail("A closed-eye blink must advance the palette color");
}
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
      await page.locator("#portfolio-work .portfolio-agent-entry").click();
      await page.waitForURL(`${origin}/agents`);
      await page.waitForFunction(() => document.querySelector(".header-avatar .album-artwork-grid")?.children.length === 64);
      await page.waitForFunction(() => document.querySelectorAll(".header-avatar .album-artwork-grid").length === 0);
      const firstColor = await page.locator(".header-avatar .portfolio-avatar-artwork").getAttribute("data-agent-color");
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
        const frame = node.closest(".portfolio-v4"), edge = getComputedStyle(frame, "::before");
        if (innerWidth >= 768 && (Math.abs(parseFloat(edge.height) - frame.getBoundingClientRect().height) > 1 || edge.top !== "0px")) throw Error("Hairlines must extend from the page top to its bottom");
        return { border: edge.content === "none" ? "0px" : edge.width, borderColor: edge.backgroundColor, hover: getComputedStyle(row).backgroundColor, gutter: getComputedStyle(node.querySelector(".agent-row-number")).display };
      });
      assert.equal(appearance.gutter, width === 1440 ? "block" : "none");
      if (width === 1440) { assert.equal(appearance.border, "0.5px"); assert.notEqual(appearance.borderColor, "rgb(246, 248, 250)"); assert.equal(appearance.hover, "rgb(246, 248, 250)"); }
      else { assert.equal(appearance.border, "0px"); assert.equal(appearance.hover, "rgba(0, 0, 0, 0)"); }
      assert.equal(await page.locator("details.agent-project").count(), 11);
      assert.equal(await page.locator("details.agent-project[open]").count(), 0);
      assert.equal(await page.getByText("All media sizes", { exact: true }).count(), 0);
      await page.locator(".agent-project summary").first().click();
      assert.equal(await page.locator("details.agent-project[open]").count(), 1);
      assert.equal(await page.locator(".agent-project[open]").getByText(/Explored exposing search throughout Shop/).isVisible(), true);
      assert.equal(await page.locator(".agent-project[open]").getByRole("link", { name: "Video", exact: true }).count(), 1);
      await page.locator(".agent-project summary").first().click();
      await page.screenshot({ path: `/tmp/agent-editor-${engine.name()}-${width}.png` });
      await page.getByRole("button", { name: "Open design controls", exact: true }).click();
      const inverted = page.getByRole("button", { name: "Cycle bot colors" });
      assert.equal(await inverted.getAttribute("data-bot-colors"), "inverted");
      await page.waitForTimeout(450);
      const eyeColor = () => page.locator(".header-avatar .album-artwork-layer img").evaluate(img => {
        const canvas = document.createElement("canvas"); canvas.width = canvas.height = 32;
        const context = canvas.getContext("2d"); context.drawImage(img, 0, 0, 32, 32);
        const { data } = context.getImageData(0, 0, 32, 32), counts = {};
        for (let index = 0; index < data.length; index += 4) {
          const color = [...data.slice(index, index + 3)].join(",");
          if (color !== "246,248,250" && data[index + 3] === 255) counts[color] = (counts[color] ?? 0) + 1;
        }
        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
      });
      const invertedSource = await page.locator(".header-avatar .album-artwork-layer img").getAttribute("src");
      const firstEye = await eyeColor();
      const nextEye = await changedColor(eyeColor, firstEye);
      assert.notEqual(nextEye, firstEye, "The first blink changes the colored eyes");
      assert.notEqual(await changedColor(eyeColor, nextEye), nextEye, "The next blink changes the color again");
      assert.equal(await page.locator(".header-avatar .album-artwork-layer img").getAttribute("src"), invertedSource, "Blink colors animate without restarting the artwork swap");
      assert.match(decodeURIComponent(invertedSource), /fill="#f6f8fa"/i);
      await inverted.click();
      assert.equal(await inverted.getAttribute("data-bot-colors"), "background");
      await page.waitForTimeout(450);
      const backgroundColor = () => page.locator(".header-avatar .album-artwork-layer img").evaluate(img => {
        const canvas = document.createElement("canvas"); canvas.width = canvas.height = 32;
        const context = canvas.getContext("2d"); context.drawImage(img, 0, 0, 32, 32);
        const { data } = context.getImageData(0, 0, 32, 32);
        const background = [...data.slice(0, 3)].join(",");
        let whitePixels = 0;
        for (let index = 0; index < data.length; index += 4) if (data[index] === 255 && data[index + 1] === 255 && data[index + 2] === 255) whitePixels++;
        return { background, whitePixels };
      });
      const firstBackground = await backgroundColor();
      await changedColor(async () => (await backgroundColor()).background, firstBackground.background);
      const secondBackground = await backgroundColor();
      assert.notEqual(secondBackground.background, firstBackground.background, "The background changes at the first blink");
      assert.ok(secondBackground.whitePixels > 10, "Eyes remain white on the changing background");
      assert.notEqual(await changedColor(async () => (await backgroundColor()).background, secondBackground.background), secondBackground.background, "The background changes at the next blink");
      await inverted.click();
      assert.equal(await inverted.getAttribute("data-bot-colors"), "original");
      await inverted.click();
      assert.equal(await inverted.getAttribute("data-bot-colors"), "inverted");
      assert.match(await page.locator(".header-label").evaluate(node => getComputedStyle(node).fontFamily), /otto/i);
      await page.getByRole("button", { name: "Use consistent 4px tab spacing" }).click();
      await page.waitForTimeout(450);
      const gaps = await page.locator(".portfolio-header").evaluate(header => {
        const nav = header.querySelector(".header-tabs");
        const links = [...nav.querySelectorAll("a")];
        const boxes = links.map(link => link.getBoundingClientRect());
        return { gap: getComputedStyle(nav).gap,
          probes: boxes.slice(0, -1).map((box, index) => ({ x: (box.right + boxes[index + 1].left) / 2, y: box.top + box.height / 2 })) };
      });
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
            window.__modeFrames.push({ opacity: Number(style.opacity), scale: matrix.a, x: matrix.e, filter: style.filter, visible: document.querySelectorAll('.portfolio-panel:not([hidden])').length });
            window.__modeFrame = requestAnimationFrame(sample);
          };
          sample();
        });
        if (name === "agents") await page.locator("#portfolio-info .portfolio-agent-entry").click();
        else await nav.getByRole("link", { name, exact: true }).click();
        await page.waitForTimeout(300);
        return page.evaluate(() => { cancelAnimationFrame(window.__modeFrame); return window.__modeFrames; });
      };
      const transition = page.getByRole("button", { name: "Toggle page transition mode" });
      assert.equal(await transition.getAttribute("data-page-transition"), "surface");
      const surface = await capture("Info");
      assert.ok(surface.some(frame => frame.opacity > 0 && frame.opacity < 1 && frame.scale < 1 && frame.filter !== "none"));
      assert.ok(surface.every(frame => Math.abs(frame.x) < 0.001), "Surface mode never slides");
      assert.ok(surface.every(frame => frame.visible === 1), "Page text never overlaps during the handoff");
      await transition.click();
      assert.equal(await transition.getAttribute("data-page-transition"), "slide");
      await page.waitForTimeout(200);
      const slide = await capture("agents");
      assert.ok(slide.some(frame => Math.abs(frame.x) > 1), "Slide mode has visible travel");
      assert.ok(slide.every(frame => frame.opacity === 1 && frame.scale === 1 && frame.filter === "none"), "Slide mode has no surface effects");
      assert.ok(slide.every(frame => frame.visible === 1));
      await page.waitForTimeout(350);
      const secondColor = await page.locator(".header-avatar .portfolio-avatar-artwork").getAttribute("data-agent-color");
      assert.notEqual(secondColor, firstColor, "Each visit picks a fresh palette color");
      await transition.click();
      assert.equal(await transition.getAttribute("data-page-transition"), "surface");
      await page.evaluate(() => document.activeElement?.blur());
      await page.keyboard.press("ArrowRight");
      await page.waitForURL(`${origin}/`);
      await page.keyboard.press("ArrowRight");
      await page.waitForURL(`${origin}/info`);
      await page.keyboard.press("ArrowLeft");
      await page.waitForURL(`${origin}/`);
      await page.keyboard.press("ArrowLeft");
      await page.waitForURL(`${origin}/info`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      await page.locator("#portfolio-info .portfolio-agent-entry").click();
      await page.waitForURL(`${origin}/agents`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      await page.evaluate(() => { const input = document.createElement('input'); input.id = 'keyboard-check'; document.body.append(input); input.focus(); });
      await page.keyboard.press("ArrowLeft");
      assert.equal(new URL(page.url()).pathname, "/agents", "Text editing keeps the arrow keys");
      await page.evaluate(() => document.getElementById('keyboard-check').remove());
      await nav.getByRole("link", { name: "Work", exact: true }).focus();
      await page.keyboard.press("ArrowLeft");
      await page.waitForURL(`${origin}/info`);
      assert.equal(await nav.getByRole("link", { name: "Info", exact: true }).evaluate(node => getComputedStyle(node).outlineStyle), "none", "Arrow switching suppresses the tab focus border");
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      await page.keyboard.press("Tab");
      const markdownTab = nav.getByRole("link", { name: "Work", exact: true });
      assert.equal(await nav.getAttribute("data-arrow-focus"), null, "Tab clears arrow-only focus suppression");
      // WebKit's default preference skips links; Option-Tab establishes native keyboard focus there.
      if (engine === webkit) await page.keyboard.press("Alt+Tab");
      await markdownTab.focus();
      assert.notEqual(await markdownTab.evaluate(node => getComputedStyle(node).outlineStyle), "none", "Normal Tab navigation retains its focus ring");
      await page.keyboard.press("Enter");
      await page.waitForURL(`${origin}/`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      await page.locator("#portfolio-work .portfolio-agent-entry").click();
      await page.waitForURL(`${origin}/agents`);
      await page.waitForFunction(() => document.querySelector('.portfolio-panels')?.dataset.phase === 'idle');
      const currentColor = await page.locator(".header-avatar .portfolio-avatar-artwork").getAttribute("data-agent-color");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForTimeout(350);
      const botSource = await page.locator(".header-avatar .album-artwork-layer img").getAttribute("src");
      assert.equal(decodeURIComponent(botSource).includes("@keyframes"), false, "Reduced motion uses a still face");
      assert.equal(await page.locator(".header-avatar .portfolio-avatar-artwork").getAttribute("data-agent-color"), currentColor);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ browser: engine.name(), width, appearance, avatarSwapAndMotion: true, randomVisits: true, nesting: true, debugModes: true, gapHitAreas: true, reducedMotion: true }));
      await page.close();
    }
  } finally { await browser.close(); }
}
