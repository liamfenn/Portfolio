import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { agentProjects, agentProfile, portfolioMarkdown, projectMarkdown } from "../src/lib/agent-portfolio.ts";
import { PROJECTS } from "../src/lib/portfolio-projects.ts";
import { agentDestination, isAgentUserAgent, prefersMarkdown } from "../src/lib/agent-discovery.ts";
import { PORTFOLIO_PROFILE, COSMOS_COLLECTIONS, portfolioBioParts } from "../src/lib/portfolio-profile.ts";
import { markdownResponse } from "../src/lib/agent-response.ts";

const origin = "https://preview.example.com";

test("agent exports contain exactly the published feed in its curated order", () => {
  const projects = agentProjects(origin);
  assert.deepEqual(projects.map(project => project.id), PROJECTS.map(project => project.id));
  assert.equal(projects.length, 11);
  assert.equal(new Set(projects.map(project => project.id)).size, projects.length);
  for (const project of projects) {
    const source = PROJECTS.find(source => source.id === project.id);
    assert.equal(project.description, source.description);
    assert.deepEqual(project.contributors, source.team ?? []);
    assert.deepEqual(project.tools, source.tech ?? []);
    assert.equal(new URL(project.markdownUrl).origin, origin);
    assert.ok(project.media.files.length > 0);
  }
});

test("media files use actual delivery formats, full metadata and working download forms", () => {
  for (const project of agentProjects(origin)) {
    for (const file of project.media.files) {
      assert.ok(file.width > 0 && file.height > 0);
      const url = new URL(file.url);
      assert.ok(["https:", "http:"].includes(url.protocol));
      if (url.hostname.endsWith(".public.blob.vercel-storage.com")) assert.equal(new URL(file.downloadUrl).searchParams.get("download"), "1");
      else {
        assert.equal(url.origin, origin);
        assert.ok(existsSync(new URL(`../public${url.pathname}`, import.meta.url)));
      }
    }
    if (project.media.kind === "video") assert.ok(project.media.files.some(file => file.format === "mp4"));
  }
  const icons = agentProjects(origin).find(project => project.id === "shop-testflight-icons");
  assert.equal(icons.description, "Description coming soon.");
  assert.deepEqual(icons.contributors, []);
});

test("full and individual Markdown preserve descriptions, contributor destinations and media links", () => {
  const full = portfolioMarkdown(origin, true);
  const profile = agentProfile(origin);
  for (const project of profile.projects) {
    const markdown = projectMarkdown(project);
    assert.ok(full.includes(project.description));
    assert.ok(markdown.includes(project.description));
    for (const person of project.contributors) assert.ok(markdown.includes(person.href));
    for (const file of project.media.files) assert.ok(markdown.includes(file.url));
  }
  assert.ok(full.includes(`${origin}/profile.json`));
  assert.ok(full.includes(`${origin}/projects/shop-01.md`));
  assert.ok(!full.includes("Placeholder"));
});

test("recognized AI requests go to the reading view without redirect loops or changing ordinary search crawlers", () => {
  for (const agent of ["GPTBot/1.4", "OAI-SearchBot/1.4", "ChatGPT-User/1.0", "ClaudeBot/1.0", "Claude-User", "Claude-SearchBot", "Claude-Agent", "PerplexityBot/1.0", "Perplexity-User/1.0"]) {
    const userAgent = `Mozilla/5.0 (compatible; ${agent}; example.com)`;
    assert.equal(isAgentUserAgent(userAgent), true);
    assert.equal(agentDestination("/", userAgent, "text/html"), "/agents");
    assert.equal(agentDestination("/info", userAgent, "text/html"), "/agents");
    assert.equal(agentDestination("/agents", userAgent, "text/html"), null);
    assert.equal(agentDestination("/ai", userAgent, "text/html"), "/agents");
    assert.equal(agentDestination("/profile.json", userAgent, "*/*"), null);
    assert.equal(agentDestination("/", userAgent, "text/html", true), null);
  }
  for (const userAgent of ["Mozilla/5.0 Chrome/131 Safari/537.36", "Googlebot/2.1", "Bingbot/2.0", "NotGPTBot/1.0", "curl/8.0"]) assert.equal(agentDestination("/", userAgent, "text/html"), null);
});

test("explicit Markdown negotiation respects quality values and preserves file requests", () => {
  assert.equal(prefersMarkdown("text/markdown"), true);
  assert.equal(prefersMarkdown("text/html;q=0.5, text/markdown;q=1"), true);
  assert.equal(prefersMarkdown("text/html;q=1, text/markdown;q=0.2"), false);
  assert.equal(prefersMarkdown("text/markdown;q=0, */*"), false);
  assert.equal(prefersMarkdown("text/markdown;q=invalid"), false);
  assert.equal(agentDestination("/agents", "", "text/markdown"), "/llms-full.txt");
  assert.equal(agentDestination("/projects/shop-01.md", "GPTBot/1.4", "text/markdown"), null);
});

test("Markdown is UTF-8, discoverable and downloadable without changing its content", async () => {
  const response = markdownResponse("# Liam Fennell\n\n1600 × 1600\n", new Request(`${origin}/llms-full.txt?download=1`), "liam-fennell.md");
  assert.equal(response.headers.get("content-type"), "text/markdown; charset=utf-8");
  assert.equal(response.headers.get("content-disposition"), 'attachment; filename="liam-fennell.md"');
  assert.ok(response.headers.get("link").includes("/profile.json"));
  assert.equal(await response.text(), "# Liam Fennell\n\n1600 × 1600\n");
});


test("agent profile and Markdown stay aligned with the complete shared Info content", () => {
  const profile = agentProfile(origin), markdown = portfolioMarkdown(origin, true);
  assert.equal(profile.summary, portfolioBioParts().map(part => part.text).join(""));
  for (const part of portfolioBioParts()) if (part.href) assert.ok(markdown.includes(part.href));
  for (const paragraph of PORTFOLIO_PROFILE.approach) assert.ok(markdown.includes(paragraph));
  assert.ok(markdown.includes(PORTFOLIO_PROFILE.references));
  for (const collection of COSMOS_COLLECTIONS) {
    const exported = profile.collections.find(item => item.title === collection.title);
    assert.equal(exported.url, collection.href);
    assert.equal(exported.count, collection.count);
    assert.ok(markdown.includes(collection.href));
  }
  assert.equal(profile.collections.find(item => item.title === "interiors").url, "https://www.cosmos.so/notliam/interiors1");
});

test("the common biography responds to changed profile fields instead of keeping copied names", () => {
  const changed = { ...PORTFOLIO_PROFILE, title: "Design Engineer", employer: "Example", employerUrl: "https://example.com", product: "Prototype", productUrl: "https://example.com/product" };
  const parts = portfolioBioParts(changed), text = parts.map(part => part.text).join("");
  assert.ok(text.startsWith("I’m a Design Engineer at Example, working somewhere between pixels and code on Prototype."));
  assert.ok(parts.some(part => part.text === "Example" && part.href === changed.employerUrl));
  assert.ok(parts.some(part => part.text === "Prototype" && part.href === changed.productUrl));
});
