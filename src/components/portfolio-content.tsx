"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { tabForPath, type PortfolioTab } from "@/lib/portfolio-navigation";
import { usePortfolioExperiments } from "@/components/portfolio-experiments";
import { PortfolioHeader } from "@/components/portfolio-header";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion-preference";
import { refreshVideoVisibility } from "@/lib/video-playback";

type Transition = { tab: PortfolioTab; target: PortfolioTab; phase: "idle" | "exit" | "enter" };

function PortfolioPanel({ tab, active, children }: { tab: PortfolioTab; active: boolean; children: ReactNode }) {
  // Retain the media nodes while the one visible panel hands off to the next.
  useLayoutEffect(() => { refreshVideoVisibility(); }, [active]);
  return <div id={`portfolio-${tab}`} role="region" aria-label={tab === "work" ? "Home" : "Agents"} className="portfolio-panel"
    data-active={active} hidden={!active} inert={!active} aria-hidden={!active}>{children}</div>;
}

export function PortfolioContent({ work, markdown }: { work: ReactNode; markdown: ReactNode }) {
  const { pageTransitionMode, pageHairlines, collectionsLayout } = usePortfolioExperiments();
  const tab = tabForPath(usePathname());
  const reducedMotion = useReducedMotionPreference();
  const panels = useRef<HTMLDivElement>(null);
  const shownTab = useRef(tab);
  const [transition, setTransition] = useState<Transition>({ tab, target: tab, phase: "idle" });
  if (transition.target !== tab || (reducedMotion && transition.phase !== "idle")) {
    setTransition(reducedMotion ? { tab, target: tab, phase: "idle" }
      : { ...transition, target: tab, phase: tab === transition.tab ? "enter" : "exit" });
  }
  useLayoutEffect(() => {
    if (shownTab.current === transition.tab) return;
    shownTab.current = transition.tab;
    // Reset between panels, after the old content exits and before the new content paints.
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [transition.tab]);
  const finishPhase = useCallback((phase: Transition["phase"], shown: PortfolioTab) => {
    setTransition(current => current.phase !== phase || current.tab !== shown ? current : current.phase === "exit"
      ? { tab: current.target, target: current.target, phase: "enter" }
      : { ...current, phase: "idle" });
  }, [setTransition]);
  useEffect(() => {
    if (transition.phase === "idle") return;
    const panel = panels.current?.querySelector<HTMLElement>('[data-active="true"]');
    if (!panel) return;
    const duration = parseFloat(getComputedStyle(panel).animationDuration) * 1000;
    // Complete even if motion preferences change or an animation event is cancelled.
    const timer = window.setTimeout(() => finishPhase(transition.phase, transition.tab), duration + 16);
    return () => window.clearTimeout(timer);
  }, [transition, pageTransitionMode, finishPhase]);
  return <>
    <PortfolioHeader tab={tab} />
    <div ref={panels} className="portfolio-panels" data-page-hairlines={pageHairlines || undefined} data-collections-layout={collectionsLayout === "striped" ? undefined : collectionsLayout} inert={transition.phase === "exit"} data-direction={tab === "md" ? "next" : "previous"} data-phase={transition.phase} data-transition-mode={pageTransitionMode}
      onAnimationEnd={event => {
        if (event.target instanceof Element && event.target.matches('.portfolio-panel[data-active="true"]')) finishPhase(transition.phase, transition.tab);
      }}>
      <PortfolioPanel tab="work" active={transition.tab === "work"}>{work}</PortfolioPanel>
      <PortfolioPanel tab="md" active={transition.tab === "md"}>{markdown}</PortfolioPanel>
    </div>
  </>;
}
