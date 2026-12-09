"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PORTFOLIO_TABS, tabForPath, type PortfolioTab } from "@/lib/portfolio-navigation";
import { usePortfolioExperiments } from "@/components/portfolio-experiments";
import { PortfolioHeader } from "@/components/portfolio-header";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion-preference";
import { refreshVideoVisibility } from "@/lib/video-playback";

type Transition = { tab: PortfolioTab; target: PortfolioTab; direction: "previous" | "next"; phase: "idle" | "exit" | "enter" };
const directionTo = (from: PortfolioTab, to: PortfolioTab) => PORTFOLIO_TABS.findIndex(item => item.value === to) > PORTFOLIO_TABS.findIndex(item => item.value === from) ? "next" : "previous";

function PortfolioPanel({ tab, active, children }: { tab: PortfolioTab; active: boolean; children: ReactNode }) {
  // Retain the media nodes while the one visible panel hands off to the next.
  useLayoutEffect(() => { refreshVideoVisibility(); }, [active]);
  return <div id={`portfolio-${tab}`} role="region" aria-labelledby={`portfolio-tab-${tab}`} className="portfolio-panel"
    data-active={active} hidden={!active} inert={!active} aria-hidden={!active}>{children}</div>;
}

export function PortfolioContent({ work, info, markdown }: { work: ReactNode; info: ReactNode; markdown: ReactNode }) {
  const { pageTransitionMode } = usePortfolioExperiments();
  const tab = tabForPath(usePathname());
  const router = useRouter();
  const reducedMotion = useReducedMotionPreference();
  const panels = useRef<HTMLDivElement>(null);
  const [transition, setTransition] = useState<Transition>({ tab, target: tab, direction: "next", phase: "idle" });
  if (transition.target !== tab || (reducedMotion && transition.phase !== "idle")) {
    setTransition(reducedMotion ? { tab, target: tab, direction: directionTo(transition.tab, tab), phase: "idle" }
      : { ...transition, target: tab, phase: tab === transition.tab ? "enter" : "exit", direction: transition.phase === "exit" ? transition.direction : directionTo(transition.tab, tab) });
  }
  const finishPhase = useCallback((phase: Transition["phase"], shown: PortfolioTab) => {
    setTransition(current => current.phase !== phase || current.tab !== shown ? current : current.phase === "exit"
      ? { tab: current.target, target: current.target, phase: "enter", direction: directionTo(current.tab, current.target) }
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
  const changeTab = useCallback((next: PortfolioTab) => {
    if (next === tabForPath(window.location.pathname)) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    router.push(PORTFOLIO_TABS.find(item => item.value === next)!.href, { scroll: false });
  }, [router]);
  useEffect(() => {
    const navigate = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), audio, video, [role="slider"], [role="listbox"], [role="menu"], [role="dialog"]')) return;
      // The URL updates before React effects on rapid key presses, especially in Safari.
      const index = PORTFOLIO_TABS.findIndex(item => item.value === tabForPath(window.location.pathname));
      event.preventDefault();
      changeTab(PORTFOLIO_TABS[(index + (event.key === "ArrowRight" ? 1 : -1) + PORTFOLIO_TABS.length) % PORTFOLIO_TABS.length].value);
    };
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [changeTab]);
  return <>
    <PortfolioHeader tab={tab} onTabChange={changeTab} />
    <div ref={panels} className="portfolio-panels" inert={transition.phase === "exit"} data-active-tab={tab} data-direction={transition.direction} data-phase={transition.phase} data-transition-mode={pageTransitionMode}
      onAnimationEnd={event => {
        if (event.target instanceof Element && event.target.matches('.portfolio-panel[data-active="true"]')) finishPhase(transition.phase, transition.tab);
      }}>
      <PortfolioPanel tab="work" active={transition.tab === "work"}>{work}</PortfolioPanel>
      <PortfolioPanel tab="info" active={transition.tab === "info"}>{info}</PortfolioPanel>
      <PortfolioPanel tab="md" active={transition.tab === "md"}>{markdown}</PortfolioPanel>
    </div>
  </>;
}
