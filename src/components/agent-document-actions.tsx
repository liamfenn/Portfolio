"use client";

import { useState } from "react";
import { InspectableText } from "@/components/design-inspector";

/** Copy the full Markdown export; shared by the document actions and the scrolled Agents bar. */
export async function copyPortfolioMarkdown() {
  const markdown = fetch("/llms-full.txt").then(async response => {
    if (!response.ok) throw new Error("Markdown unavailable");
    return new Blob([await response.text()], { type: "text/plain" });
  });
  try {
    // Safari drops the click's permission across an awaited fetch; a pending ClipboardItem keeps it.
    if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) await navigator.clipboard.write([new ClipboardItem({ "text/plain": markdown })]);
    else await navigator.clipboard.writeText(await (await markdown).text());
    return true;
  } catch { return false; }
}

export function AgentDocumentActions() {
  const [status, setStatus] = useState("");
  const copy = async () => setStatus(await copyPortfolioMarkdown() ? "Copied" : "Use the raw file to copy");
  return <nav className="agent-document-actions sr-only" aria-label="Document actions">
    <a href="/llms-full.txt" type="text/markdown" rel="alternate"><InspectableText>Raw Markdown</InspectableText></a>
    <a href="/llms-full.txt?download=1" download="liam-fennell.md"><InspectableText>Download .md</InspectableText></a>
    <button type="button" data-hover-glitch onClick={copy}><InspectableText>Copy .md</InspectableText></button>
    <span role="status" aria-live="polite"><InspectableText>{status}</InspectableText></span>
  </nav>;
}
