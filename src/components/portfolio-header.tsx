"use client";

import { PortfolioAvatar } from "@/components/portfolio-avatar";
import { usePortfolioExperiments } from "@/components/portfolio-experiments";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { InspectableText } from "@/components/design-inspector";
import { PORTFOLIO_TABS, type PortfolioTab } from "@/lib/portfolio-navigation";
import type { ProjectPreview } from "@/lib/project-previews";
import { PROJECTS } from "@/lib/portfolio-projects";
import { useColorScramble } from "@/hooks/use-color-scramble";
import { FILTER_SCRAMBLE } from "@/lib/text-scramble";

function ProjectDetail({ text, className, href }: { text: string; className: string; href?: string }) {
  const reducedMotion = useReducedMotion();
  const { ref } = useColorScramble({
    ...FILTER_SCRAMBLE, text, ignore: [], playOnMount: false, speed: reducedMotion ? 0 : FILTER_SCRAMBLE.speed,
  });
  const content = <InspectableText text={text}><span className="sr-only">{text}</span><span ref={ref} data-hover-glitch-text={href ? "" : undefined} aria-hidden="true">{text}</span></InspectableText>;
  return href ? <a className={className} href={href} target="_blank" rel="noreferrer">{content}</a> : <span className={className}>{content}</span>;
}

export function PortfolioHeader({ tab, onTabChange }: { tab: PortfolioTab; onTabChange: (tab: PortfolioTab) => void }) {
  const { compactTabSpacing } = usePortfolioExperiments();
  const [scrolled, setScrolled] = useState(false);
  const [feedProject, setFeedProject] = useState<ProjectPreview | null>(null);
  const header = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLElement>(null);
  const overImages = tab === "work" && feedProject !== null;

  useEffect(() => {
    const bar = header.current;
    const feed = document.querySelector<HTMLElement>(".feed-projects");
    if (!bar || !feed) return;
    const cards = Array.from(feed.querySelectorAll<HTMLElement>("[data-project-id]"));
    let frame: number | null = null;
    const update = () => {
      frame = null;
      setScrolled(window.scrollY > 0);
      const line = bar.getBoundingClientRect().bottom;
      let project = null;
      if (tab === "work" && feed.getBoundingClientRect().bottom > line) {
        // Hold the preceding project through the gap until the next media reaches the bar.
        for (const card of cards) {
          if ((card.querySelector(".homepage-card-media-frame") ?? card).getBoundingClientRect().top > line) break;
          project = PROJECTS.find(project => project.id === card.dataset.projectId) ?? null;
        }
      }
      setFeedProject(project);
    };
    const schedule = () => { if (frame === null) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(feed);
    observer.observe(bar);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [tab]);

  useEffect(() => {
    const group = tabs.current;
    const selected = group?.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
    if (!group) return;
    const update = () => {
      const bar = header.current, width = parseFloat(getComputedStyle(group).width);
      const frame = bar?.closest<HTMLElement>(".portfolio-v4");
      frame?.style.setProperty("--header-tabs-width", `${width}px`);
      if (bar) frame?.style.setProperty("--portfolio-navigation-space", `${width + parseFloat(getComputedStyle(bar).columnGap)}px`);
      group.style.setProperty("--tab-left", `${selected?.offsetLeft ?? 0}px`);
      group.style.setProperty("--tab-width", `${selected?.offsetWidth ?? 0}px`);
      group.dataset.tabsReady = "";
    };
    const observer = new ResizeObserver(update);
    observer.observe(group);
    if (selected) observer.observe(selected);
    update();
    return () => observer.disconnect();
  }, [tab, overImages, compactTabSpacing]);

  return <div ref={header} data-agent-page={tab === "md" || undefined} data-compact-tabs={compactTabSpacing || undefined} className={`portfolio-header${scrolled ? " is-scrolled" : ""}${overImages ? " is-over-images" : ""}`}>
    <span className="header-fill" aria-hidden="true" />
    <button className="header-avatar hover-surface" type="button" data-inspector-toggle aria-label="Open design controls" inert={overImages} aria-hidden={overImages}>
      <PortfolioAvatar agent={false} />
    </button>
    <div id="portfolio-file-title" className="header-label text-bodySerif">
      <ProjectDetail text={tab === "md" ? "liam.md" : overImages ? feedProject.company : "Liam Fennell"} className="header-company" href={overImages ? feedProject.companyHref : undefined} />
    </div>
    <nav ref={tabs} className="header-tabs text-bodySans" aria-label="Portfolio" inert={overImages} aria-hidden={overImages}
      onPointerDown={event => { delete event.currentTarget.dataset.arrowFocus; }}
      onKeyDown={event => { if (event.key === "Tab") delete event.currentTarget.dataset.arrowFocus; }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) delete event.currentTarget.dataset.arrowFocus; }}>
      <span className="header-tab-highlight" aria-hidden="true" />
      {PORTFOLIO_TABS.map(({ value, label, href }, index) => <Link key={value} id={`portfolio-tab-${value}`} data-tab={value} href={href} scroll={false}
        className="hover-surface" aria-label={value === "md" ? label : undefined} data-hover-glitch={tab !== value && value !== "md" ? "" : undefined} data-hover-glitch-skip={tab === value ? "" : undefined}
        aria-current={tab === value ? "page" : undefined} aria-controls={`portfolio-${value}`}
        onNavigate={() => { if (tab === value) window.scrollTo({ top: 0, behavior: "instant" }); }} onKeyDown={event => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          if (tabs.current) tabs.current.dataset.arrowFocus = "";
          const next = PORTFOLIO_TABS[event.key === "Home" ? 0 : event.key === "End" ? PORTFOLIO_TABS.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + PORTFOLIO_TABS.length) % PORTFOLIO_TABS.length];
          onTabChange(next.value);
          tabs.current?.querySelector<HTMLAnchorElement>(`[data-tab="${next.value}"]`)?.focus();
        }}>{value === "md" ? <PortfolioAvatar agent active={tab === "md"} pageSurface={tab !== "md"} /> : <InspectableText>{label}</InspectableText>}</Link>)}
    </nav>
    {overImages && <div className="header-period text-bodySans"><ProjectDetail text={`${feedProject.quarter ? `Q${feedProject.quarter} ` : ""}${String(feedProject.year).slice(-2)}`} className="header-project-period" /></div>}
  </div>;
}
