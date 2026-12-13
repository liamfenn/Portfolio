"use client";

import { useSyncExternalStore } from "react";
import { InspectableText } from "@/components/design-inspector";
import { DESIGNER_QUOTES, nextQuoteIndex, quoteAttribution } from "@/lib/designer-quotes";

const STORAGE_KEY = "portfolio-designer-quote";
let loadIndex: number | undefined;

// Chosen once per page load, so moving between Home and Agents keeps the same quote.
function quoteIndex() {
  if (loadIndex !== undefined) return loadIndex;
  let previous: string | null = null;
  try { previous = localStorage.getItem(STORAGE_KEY); } catch {}
  loadIndex = nextQuoteIndex(previous, DESIGNER_QUOTES.length);
  try { localStorage.setItem(STORAGE_KEY, String(loadIndex)); } catch {}
  return loadIndex;
}

const subscribe = () => () => {};

export function DesignerQuote() {
  // The server and no-JS render show the first quote; hydration swaps in this load's pick before the block scrolls into view.
  const quote = DESIGNER_QUOTES[useSyncExternalStore(subscribe, quoteIndex, () => 0)];
  return <figure className="portfolio-quote text-bodySerif">
    {/* One text block: the blank line before the attribution is a line of body leading, like the intro's gaps. */}
    <p>
      <InspectableText><q cite={quote.source}>{quote.text}</q></InspectableText><br /><br />
      <cite className="portfolio-quote-attribution"><InspectableText>{quoteAttribution(quote)}</InspectableText></cite>
    </p>
  </figure>;
}
