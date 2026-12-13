import test from "node:test";
import assert from "node:assert/strict";
import { tabForPath } from "../src/lib/portfolio-navigation.ts";

test("portfolio routes resolve to Home or the agent reader", () => {
  assert.equal(tabForPath("/"), "work");
  assert.equal(tabForPath("/info"), "work");
  assert.equal(tabForPath("/agents"), "md");
  assert.equal(tabForPath("/ai"), "md");
});
