import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium, webkit } from "playwright-core";

const origin = process.argv[2] ?? "http://localhost:3007";
const request = (path, headers = {}) => fetch(`${origin}${path}`, { headers, redirect: "manual" });
const index = await request("/llms.txt");
assert.match(index.headers.get("content-type"), /text\/markdown/);
assert.ok((await index.text()).includes(`${origin}/projects/shop-01.md`));
const full = await request("/llms-full.txt");
const markdown = await full.text();
assert.ok(markdown.includes("Gyroscope-driven movement"));
assert.ok(markdown.includes("Transparent WebM"));
const manifest = await (await request("/profile.json")).json();
assert.equal(manifest.projects.length, 11);
for (const project of manifest.projects) {
  const response = await fetch(project.markdownUrl);
  assert.equal(response.status, 200);
  assert.ok((await response.text()).includes(project.description));
}
assert.equal((await request("/projects/not-published.md")).status, 404);
for (const ua of ["GPTBot/1.4", "OAI-SearchBot/1.4", "ChatGPT-User/1.0", "ClaudeBot/1.0", "Claude-SearchBot/1.0", "PerplexityBot/1.0"]) {
  const response = await request("/", { "User-Agent": ua });
  assert.equal(response.status, 307);
  assert.equal(new URL(response.headers.get("location"), origin).pathname, "/agents");
  assert.match(response.headers.get("vary"), /User-Agent/);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.equal((await request("/agents", { "User-Agent": ua })).status, 200);
}
assert.equal((await request("/", { "User-Agent": "Googlebot/2.1" })).status, 200);
assert.equal((await request("/", { "User-Agent": "Mozilla/5.0 Chrome/131 Safari/537.36" })).status, 200);
const legacy = await request("/ai");
assert.equal(legacy.status, 308);
assert.equal(new URL(legacy.headers.get("location"), origin).pathname, "/agents");
const negotiated = await request("/agents", { Accept: "text/markdown" });
assert.equal(new URL(negotiated.headers.get("location"), origin).pathname, "/llms-full.txt");
assert.match((await request("/agents")).headers.get("link"), /llms-full/);
assert.ok((await (await request("/robots.txt")).text()).includes("/llms.txt"));
assert.ok((await (await request("/sitemap.xml")).text()).includes(`${origin}/agents`));
console.log(JSON.stringify({ endpoints: true, projectFiles: manifest.projects.length, crawlerRedirects: true, contentNegotiation: true }));

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ headless: true, ...(engine === chromium ? { channel: "chrome" } : {}) });
  try {
    for (const width of [1440, 393]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, acceptDownloads: true });
      await context.addInitScript(() => { Object.defineProperty(navigator, "clipboard", { value: { writeText: async text => { window.__copiedMarkdown = text; } }, configurable: true }); });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.route(/\.(?:mp4|webm|mov)(?:\?|$)/, route => route.abort());
      await page.goto(`${origin}/agents?inspect=off`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const nav = page.getByRole("navigation", { name: "Portfolio" });
      assert.equal(await nav.locator("a[href]").count(), 1, "Only the bot links; liam.md is a label");
      assert.equal(await nav.locator(".header-bot[data-selected]").count(), 1);
      assert.equal(await page.locator(".header-identity .sr-only").innerText(), "liam.md");
      const style = await page.locator(".header-label").evaluate(node => ({ font: getComputedStyle(node).fontFamily }));
      assert.match(style.font, /otto/i);
      assert.match(await page.locator(".agent-document").evaluate(node => getComputedStyle(node).fontFamily), /geist/i);
      assert.equal(await page.evaluate(() => [...document.fonts].some(face => /geist/i.test(face.family) && face.status === "loaded")), true);
      assert.equal(await page.locator("#portfolio-work").isVisible(), false);
      assert.equal(await page.locator(".agent-project").count(), 11);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      const reader = page.locator("#portfolio-md");
      assert.equal(await reader.locator(".agent-document-toolbar, .agent-document-file").count(), 0);
      const actionBox = await reader.locator(".agent-document-actions").boundingBox();
      assert.ok(actionBox.width <= 1 && actionBox.height <= 1, "Document actions stay visually hidden until keyboard focus");
      assert.equal(await reader.getByRole("heading", { name: "Approach", exact: true }).count(), 1);
      for (const paragraph of manifest.approach) assert.equal(await reader.getByText(paragraph, { exact: true }).isVisible(), true);
      assert.equal(await reader.getByText(manifest.references, { exact: true }).isVisible(), true);
      assert.equal(await reader.getByRole("link", { name: "interiors", exact: true }).getAttribute("href"), "https://www.cosmos.so/notliam/interiors1");
      const rows = await reader.evaluate(node => {
        const summaries = [...node.querySelectorAll(".agent-project summary")];
        return { leading: parseFloat(getComputedStyle(node.querySelector(".agent-document")).lineHeight),
          numbers: getComputedStyle(node.querySelector(".agent-row-number")).display,
          numberColor: getComputedStyle(node.querySelector(".agent-row-number")).color,
          bodyColor: getComputedStyle(node.querySelector(".agent-document")).color,
          markColors: [...node.querySelectorAll(".agent-md-mark, .agent-disclosure")].map(mark => getComputedStyle(mark).color),
          numberGap: parseFloat(getComputedStyle(node.querySelector(".agent-row-number")).paddingInlineEnd),
          rowPadding: getComputedStyle(node.querySelector(".agent-row")).paddingInlineStart,
          numberInset: node.querySelector(".agent-row-number").getBoundingClientRect().left - node.querySelector(".agent-document").getBoundingClientRect().left,
          contentGap: node.querySelector(".agent-row-content").getBoundingClientRect().left - (node.querySelector(".agent-row-number").getBoundingClientRect().right - parseFloat(getComputedStyle(node.querySelector(".agent-row-number")).paddingInlineEnd)),
          heights: summaries.map(summary => summary.getBoundingClientRect().height),
          gaps: summaries.slice(1).filter(summary => summary.parentElement.previousElementSibling?.matches(".agent-project")).map(summary => summary.getBoundingClientRect().top - summary.parentElement.previousElementSibling.getBoundingClientRect().bottom) };
      });
      assert.equal(rows.numbers, "block");
      assert.equal(rows.numberColor, "rgb(119, 119, 119)", "Line numbers use the tertiary text color");
      assert.ok(rows.markColors.every(color => color === rows.bodyColor), "Markdown syntax uses the body color, not muted");
      // The number column starts 12px from the hairline or screen edge and sits 12px before the content at every width.
      assert.equal(rows.numberGap, 12);
      assert.equal(rows.numberInset, 12);
      assert.equal(rows.contentGap, 12);
      assert.equal(rows.rowPadding, width === 1440 ? "12px" : "0px");
      assert.ok(rows.heights.every(height => Math.abs(height - rows.leading) < .5), JSON.stringify(rows));
      assert.ok(rows.gaps.every(gap => Math.abs(gap) < .5), "Projects keep the same one-line rhythm on desktop and mobile");
      await page.screenshot({ path: `/tmp/agent-portfolio-${engine.name()}-${width}.png` });
      await page.getByRole("button", { name: "Copy .md", exact: true }).focus();
      await page.getByRole("button", { name: "Copy .md", exact: true }).click();
      await page.waitForFunction(() => window.__copiedMarkdown);
      assert.equal(await page.evaluate(() => window.__copiedMarkdown), markdown);
      const downloading = page.waitForEvent("download");
      await page.getByRole("link", { name: "Download .md", exact: true }).click();
      const download = await downloading;
      assert.equal(download.suggestedFilename(), "liam-fennell.md");
      assert.equal(await readFile(await download.path(), "utf8"), markdown);
      await page.evaluate(() => { window.__media = [...document.querySelectorAll(".homepage-project-media")]; window.__documentToken = "retained"; });
      await page.evaluate(() => {
        window.__panelFrames = [];
        const sample = () => {
          const node = document.querySelector('#portfolio-work[data-active="true"]:not([hidden])');
          if (node) {
            const style = getComputedStyle(node);
            window.__panelFrames.push({ opacity: Number(style.opacity), scale: new DOMMatrixReadOnly(style.transform).a, filter: style.filter });
          }
          window.__panelFrame = requestAnimationFrame(sample);
        };
        sample();
      });
      await nav.getByRole("link", { name: "Home", exact: true }).click();
      await page.waitForURL(`${origin}/`);
      await page.waitForTimeout(250);
      assert.equal(await page.locator("#portfolio-work").isVisible(), true);
      assert.equal((await page.locator("#portfolio-work .portfolio-bio p").innerText()).split("\n\n")[0], manifest.summary);
      assert.ok((await page.locator("#portfolio-work .portfolio-bio p").innerText()).includes("A few collections I return to often : gfx, objects, interiors, interface."));
      const frames = await page.evaluate(() => { cancelAnimationFrame(window.__panelFrame); return window.__panelFrames; });
      assert.ok(frames.some(frame => frame.opacity > 0 && frame.opacity < 1 && frame.scale < 1 && frame.filter !== "none"), "Content fades, shrinks and unblurs in the default mode");
      assert.equal(await page.evaluate(() => window.__documentToken), "retained");
      assert.equal(await page.evaluate(() => window.__media.every((node, index) => node === document.querySelectorAll(".homepage-project-media")[index])), true);
      await page.goBack();
      await page.waitForURL(`${origin}/agents?inspect=off`);
      await page.waitForTimeout(250);
      assert.equal(await page.locator("#portfolio-md").isVisible(), true);
      await page.reload();
      assert.equal(await nav.locator(".header-bot[data-selected]").count(), 1);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await nav.getByRole("link", { name: "Home", exact: true }).click();
      await page.waitForURL(`${origin}/`);
      assert.equal(await page.locator("#portfolio-work").evaluate(node => getComputedStyle(node).animationDuration), "0s");
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ browser: engine.name(), width, routes: true, font: style, clipboardAndDownload: true, historyAndReload: true, retainedMedia: true, reducedMotion: true }));
      await context.close();
    }
    const noJs = await browser.newContext({ javaScriptEnabled: false });
    const page = await noJs.newPage();
    for (const [path, panel] of [["/agents", "md"], ["/", "work"]]) {
      await page.goto(`${origin}${path}`);
      assert.equal(await page.locator(`#portfolio-${panel}`).isVisible(), true, `Server renders ${path} without JavaScript`);
      assert.equal(await page.locator(".header-bot").count(), 1);
    }
    await noJs.close();
  } finally { await browser.close(); }
}
