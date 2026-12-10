import test from "node:test";
import assert from "node:assert/strict";
import { PORTFOLIO_TABS, tabForPath, swipeTab } from "../src/lib/portfolio-navigation.ts";

test("Work and Info are the swipe tabs; agent URLs resolve to the dedicated reading view", () => {
  assert.deepEqual(PORTFOLIO_TABS.map(tab => tab.href), ["/", "/info"]);
  assert.equal(tabForPath("/agents"), "md");
  assert.equal(tabForPath("/ai"), "md");
});

test("horizontal paging requires deliberate intent and does not wrap or steal vertical scrolling", () => {
  assert.equal(swipeTab("work", -90, 15), "info");
  assert.equal(swipeTab("info", 90, 15), "work");
  for (const [tab, x, y] of [["work", -30, 0], ["work", -60, 70], ["work", 90, 0], ["info", -90, 0], ["md", 90, 0]]) assert.equal(swipeTab(tab, x, y), null);
});
