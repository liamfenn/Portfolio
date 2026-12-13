import test from "node:test";
import assert from "node:assert/strict";
import { DESIGNER_QUOTES, nextQuoteIndex, quoteAttribution } from "../src/lib/designer-quotes.ts";

test("the quote set covers each favorite designer once, with a source", () => {
  assert.deepEqual(DESIGNER_QUOTES.map(quote => quote.author),
    ["Dieter Rams", "John Pawson", "Naoto Fukasawa", "Kenya Hara", "Shiro Kuramata", "Jasper Morrison", "Michael Anastassiades"]);
  for (const quote of DESIGNER_QUOTES) assert.match(quote.source, /^https:\/\//);
  assert.equal(quoteAttribution(DESIGNER_QUOTES[1]), "John Pawson, 2021");
  assert.equal(quoteAttribution(DESIGNER_QUOTES[0]), "Dieter Rams");
});

test("each load advances to the next quote and wraps around", () => {
  assert.equal(nextQuoteIndex("0", 7), 1);
  assert.equal(nextQuoteIndex("6", 7), 0);
});

test("a first visit or bad stored value starts at a random quote", () => {
  for (const stored of [null, "", "7", "-1", "1.5", "abc"]) assert.equal(nextQuoteIndex(stored, 7, () => 0.5), 3);
});
