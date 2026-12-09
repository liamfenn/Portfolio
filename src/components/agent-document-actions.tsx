"use client";

import { useState } from "react";
import { InspectableText } from "@/components/design-inspector";

export function AgentDocumentActions() {
  const [status, setStatus] = useState("");
  const copy = async () => {
    try {
      const response = await fetch("/llms-full.txt");
      if (!response.ok) throw new Error("Markdown unavailable");
      await navigator.clipboard.writeText(await response.text());
      setStatus("Copied");
    } catch { setStatus("Use the raw file to copy"); }
  };
  return <div className="agent-document-actions">
    <a href="/llms-full.txt"><InspectableText>Raw Markdown</InspectableText></a>
    <a href="/llms-full.txt?download=1" download="liam-fennell.md"><InspectableText>Download .md</InspectableText></a>
    <button type="button" data-hover-glitch onClick={copy}><InspectableText>Copy .md</InspectableText></button>
    <span role="status" aria-live="polite"><InspectableText>{status}</InspectableText></span>
  </div>;
}
