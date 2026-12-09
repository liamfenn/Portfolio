import { InspectableText } from "@/components/design-inspector";
import { PORTFOLIO_PROFILE } from "@/lib/portfolio-profile";
import type { CSSProperties, ReactNode } from "react";

export function AgentNumberGutter() { return <span className="agent-row-number" aria-hidden="true" />; }
export function AgentRow({ children, depth = 0, blank = false }: { children?: ReactNode; depth?: number; blank?: boolean }) {
  return <div className="agent-row" style={{ "--agent-row-depth": depth } as CSSProperties} aria-hidden={blank || undefined}>
    <AgentNumberGutter /><div className="agent-row-content">{children}</div>
  </div>;
}
export function AgentHeading({ level = 2, children }: { level?: 1 | 2 | 3; children: ReactNode }) {
  const Tag = `h${level}` as "h1" | "h2" | "h3";
  return <Tag><span className="agent-md-mark" aria-hidden="true">{"#".repeat(level)} </span><InspectableText>{children}</InspectableText></Tag>;
}
export function AgentLink({ href, children, download, external = false }: { href: string; children: ReactNode; download?: boolean; external?: boolean }) {
  return <><span className="agent-md-mark" aria-hidden="true">[</span><a href={href.startsWith(PORTFOLIO_PROFILE.website) ? href.slice(PORTFOLIO_PROFILE.website.length) || "/" : href} download={download || undefined} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}><InspectableText>{children}</InspectableText></a><span className="agent-md-mark" aria-hidden="true">]</span></>;
}
