"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { PORTFOLIO_TABS, tabForPath, type PortfolioTab } from "@/lib/portfolio-navigation";
import { usePortfolioExperiments } from "@/components/portfolio-experiments";
import { PortfolioHeader } from "@/components/portfolio-header";
import { refreshVideoVisibility } from "@/lib/video-playback";

function PortfolioPanel({ tab, active, children }: { tab: PortfolioTab; active: boolean; children: ReactNode }) {
  const [exited, setExited] = useState(!active);
  const reducedMotion = useReducedMotion();
  if (active && exited) setExited(false);
  const hidden = !active && (exited || Boolean(reducedMotion));
  // Keep the players mounted between visits, then pause them once the outgoing panel has faded.
  useLayoutEffect(() => { refreshVideoVisibility(); }, [hidden]);
  return <div id={`portfolio-${tab}`} role="region" aria-labelledby={`portfolio-tab-${tab}`} className="portfolio-panel"
    data-active={active} hidden={hidden} inert={!active} aria-hidden={!active}
    onAnimationEnd={event => {
      if (event.target === event.currentTarget && ["portfolio-panel-exit", "portfolio-panel-slide-exit"].includes(event.animationName) && !active) setExited(true);
    }}>{children}</div>;
}

export function PortfolioContent({ work, info, markdown }: { work: ReactNode; info: ReactNode; markdown: ReactNode }) {
  const { pageTransitionMode } = usePortfolioExperiments();
  const tab = tabForPath(usePathname());
  const router = useRouter();
  const [transition, setTransition] = useState({ tab, direction: tab === "work" ? "previous" : "next" });
  if (transition.tab !== tab) setTransition({ tab, direction: PORTFOLIO_TABS.findIndex(item => item.value === tab) > PORTFOLIO_TABS.findIndex(item => item.value === transition.tab) ? "next" : "previous" });
  const changeTab = (next: PortfolioTab) => {
    if (next === tab) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    router.push(PORTFOLIO_TABS.find(item => item.value === next)!.href, { scroll: false });
  };
  return <>
    <PortfolioHeader tab={tab} onTabChange={changeTab} />
    <div className="portfolio-panels" data-active-tab={tab} data-direction={transition.direction} data-transition-mode={pageTransitionMode}>
      <PortfolioPanel tab="work" active={tab === "work"}>{work}</PortfolioPanel>
      <PortfolioPanel tab="info" active={tab === "info"}>{info}</PortfolioPanel>
      <PortfolioPanel tab="md" active={tab === "md"}>{markdown}</PortfolioPanel>
    </div>
  </>;
}
