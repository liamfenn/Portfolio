import test from "node:test";
import assert from "node:assert/strict";
import { DESIGNER_QUOTES, nextQuoteIndex, quoteAttribution } from "../src/lib/designer-quotes.ts";

test("the quote set covers each favorite designer several times, each with a source", () => {
  const designers = ["Dieter Rams", "John Pawson", "Naoto Fukasawa", "Kenya Hara", "Shiro Kuramata", "Jasper Morrison", "Michael Anastassiades"];
  assert.deepEqual([...new Set(DESIGNER_QUOTES.map(quote => quote.author))].sort(), [...designers].sort());
  for (const designer of designers) assert.ok(DESIGNER_QUOTES.filter(quote => quote.author === designer).length >= 3, designer);
  for (const quote of DESIGNER_QUOTES) assert.match(quote.source, /^https:\/\//);
  assert.equal(new Set(DESIGNER_QUOTES.map(quote => quote.text)).size, DESIGNER_QUOTES.length);
  assert.equal(quoteAttribution(DESIGNER_QUOTES[1]), "John Pawson, 1996");
  assert.equal(quoteAttribution(DESIGNER_QUOTES[0]), "Dieter Rams");
});

test("consecutive loads, including the wrap back to the start, never repeat a designer", () => {
  DESIGNER_QUOTES.forEach((quote, index) => assert.notEqual(quote.author, DESIGNER_QUOTES[(index + 1) % DESIGNER_QUOTES.length].author, quote.text));
});

test("each load advances to the next quote and wraps around", () => {
  assert.equal(nextQuoteIndex("0", 7), 1);
  assert.equal(nextQuoteIndex("6", 7), 0);
});

test("a first visit or bad stored value starts at a random quote", () => {
  for (const stored of [null, "", "7", "-1", "1.5", "abc"]) assert.equal(nextQuoteIndex(stored, 7, () => 0.5), 3);
});
