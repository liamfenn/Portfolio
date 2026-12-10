import Link from "next/link";
import { PortfolioAvatar } from "@/components/portfolio-avatar";
import { InspectableText } from "@/components/design-inspector";

export function AgentEntry() {
  return <Link className="portfolio-agent-entry text-bodySerif hover-surface" href="/agents" scroll={false}>
    <span className="portfolio-agent-icon"><PortfolioAvatar agent /></span>
    <span className="portfolio-agent-label"><InspectableText>liam.md</InspectableText></span>
  </Link>;
}
