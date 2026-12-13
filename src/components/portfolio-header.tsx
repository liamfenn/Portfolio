"use client";

import { usePortfolioExperiments } from "@/components/portfolio-experiments";
import { PortfolioAvatar } from "@/components/portfolio-avatar";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { InspectableText } from "@/components/design-inspector";
import type { PortfolioTab } from "@/lib/portfolio-navigation";
import type { ProjectPreview } from "@/lib/project-previews";
import { PROJECTS } from "@/lib/portfolio-projects";
import { useColorScramble } from "@/hooks/use-color-scramble";
import { copyPortfolioMarkdown } from "@/components/agent-document-actions";
import { FILTER_SCRAMBLE } from "@/lib/text-scramble";

function ProjectDetail({ text, className, href, glitch = Boolean(href) }: { text: string; className: string; href?: string; glitch?: boolean }) {
  const reducedMotion = useReducedMotion();
  const { ref } = useColorScramble({
    ...FILTER_SCRAMBLE, text, ignore: [], playOnMount: false, speed: reducedMotion ? 0 : FILTER_SCRAMBLE.speed,
  });
  const content = <InspectableText text={text}><span className="sr-only">{text}</span><span ref={ref} data-hover-glitch-text={glitch ? "" : undefined} aria-hidden="true">{text}</span></InspectableText>;
  return href ? <a className={className} href={href} target="_blank" rel="noreferrer">{content}</a> : <span className={className}>{content}</span>;
}

// Long enough to read "Copied" after its scramble settles.
const COPY_STATUS_HOLD = 2000;

function HeaderCopy({ active }: { active: boolean }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), COPY_STATUS_HOLD);
    return () => window.clearTimeout(timer);
  }, [status]);
  return <>
    <button type="button" className="header-copy" data-hover-glitch inert={!active} aria-label="Copy Markdown" onClick={async () => setStatus(await copyPortfolioMarkdown() ? "copied" : "failed")}>
      <ProjectDetail text={status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy"} className="header-project-period" glitch />
    </button>
    <span className="sr-only" role="status" aria-live="polite">{status === "copied" ? "Markdown copied" : status === "failed" ? "Couldn’t copy. Use the raw Markdown file." : ""}</span>
  </>;
}

export function PortfolioHeader({ tab }: { tab: PortfolioTab }) {
  const { fullWidthBar } = usePortfolioExperiments();
  const agent = tab === "md";
  const [agentScrolled, setAgentScrolled] = useState(false);
  // Keep the outgoing project mounted so a scroll reversal can resume its fade.
  const [display, setDisplay] = useState<{ project: ProjectPreview | null; active: boolean }>({ project: null, active: false });
  const feedProject = display.project;
  const header = useRef<HTMLElement>(null);
  const overImages = !agent && display.active;
  // Agents uses the same condensed bar on scroll that Home uses over project media.
  const condensed = agent ? agentScrolled : overImages;
  const collapsed = !fullWidthBar && condensed;

  useEffect(() => {
    const bar = header.current;
    const feed = document.querySelector<HTMLElement>(".feed-projects");
    if (!bar || !feed) return;
    const items = Array.from(feed.querySelectorAll<HTMLElement>(":scope > li"));
    let frame: number | null = null;
    const update = () => {
      frame = null;
      setAgentScrolled(agent && window.scrollY > 0);
      const line = bar.getBoundingClientRect().bottom;
      let project = null;
      if (!agent && feed.getBoundingClientRect().bottom > line) {
        // Keep the previous label across the gaps between projects.
        for (const item of items) {
          if (item.getBoundingClientRect().top > line) break;
          project = PROJECTS.find(project => project.id === item.dataset.projectId) ?? null;
        }
      }
      setDisplay(previous => {
        if (!project) return previous.active ? { ...previous, active: false } : previous;
        return previous.active && previous.project === project ? previous : { project, active: true };
      });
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
  }, [agent]);

  return <nav ref={header} aria-label="Portfolio" data-agent-page={agent || undefined}
    data-collapsed={collapsed || undefined}
    className={`portfolio-header${condensed ? " is-condensed" : ""}${overImages ? " is-over-images" : ""}`}>
    <span className="header-fill" aria-hidden="true" />
    {agent ? (
      <Link className="header-home hover-surface" href="/" scroll={false} aria-label="Home">
        <span className="header-avatar"><PortfolioAvatar agent={false} /></span>
        <span className="header-label text-bodySerif"><ProjectDetail text="liam.md" className="header-company" glitch /></span>
      </Link>
    ) : <>
      <button className="header-avatar hover-surface" type="button" data-inspector-toggle aria-label="Open design controls" inert={overImages} aria-hidden={overImages}>
        <PortfolioAvatar agent={false} />
      </button>
      <div className="header-label text-bodySerif">
        <span className="header-name" aria-hidden={overImages}><InspectableText>Liam Fennell</InspectableText></span>
        <span className="header-project" inert={!overImages} aria-hidden={!overImages}>
          {feedProject && <ProjectDetail text={feedProject.company} className="header-company" href={feedProject.companyHref} />}
        </span>
      </div>
    </>}
    <Link className="header-bot hover-surface" data-tab="md" href="/agents" scroll={false} aria-label="Agents"
      aria-current={agent ? "page" : undefined} inert={condensed} aria-hidden={condensed}
      onNavigate={() => { if (agent) window.scrollTo({ top: 0, behavior: "instant" }); }}>
      <PortfolioAvatar agent active={agent} />
    </Link>
    <div className="header-period text-bodySans" aria-hidden={agent ? undefined : !overImages}>
      {agent ? <HeaderCopy active={condensed} /> : feedProject && <ProjectDetail text={`${feedProject.quarter ? `Q${feedProject.quarter} ` : ""}${String(feedProject.year).slice(-2)}`} className="header-project-period" />}
    </div>
  </nav>;
}
