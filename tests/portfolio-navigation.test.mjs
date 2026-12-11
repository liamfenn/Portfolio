import test from "node:test";
import assert from "node:assert/strict";
import { PORTFOLIO_TABS, tabForPath, swipeTab } from "../src/lib/portfolio-navigation.ts";

test("The bot joins Work and Info in navigation; agent URLs resolve to the reading view", () => {
  assert.deepEqual(PORTFOLIO_TABS.map(tab => tab.href), ["/", "/info", "/agents"]);
  assert.equal(tabForPath("/agents"), "md");
  assert.equal(tabForPath("/ai"), "md");
});

test("horizontal paging requires deliberate intent and does not wrap or steal vertical scrolling", () => {
  assert.equal(swipeTab("work", -90, 15), "info");
  assert.equal(swipeTab("info", 90, 15), "work");
  assert.equal(swipeTab("info", -90, 15), "md");
  assert.equal(swipeTab("md", 90, 15), "info");
  for (const [tab, x, y] of [["work", -30, 0], ["work", -60, 70], ["work", 90, 0], ["md", -90, 0]]) assert.equal(swipeTab(tab, x, y), null);
});
