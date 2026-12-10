"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { HomepageCard } from "@/components/homepage-card";
import type { ProjectPreview } from "@/lib/project-previews";

export function ProjectFeedList({ projects }: { projects: ProjectPreview[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const anchor = useRef<{ element: HTMLElement; top: number } | null>(null);
  const stopAnchoring = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  useLayoutEffect(() => {
    const saved = anchor.current;
    if (!saved) return;
    anchor.current = null;
    const html = document.documentElement;
    const tokens = getComputedStyle(saved.element);
    const value = tokens.getPropertyValue("--project-layout-duration").trim();
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
    let frame = 0, stopped = false;
    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      html.removeAttribute("data-feed-anchoring");
      for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) window.removeEventListener(event, stop, true);
    };
    stopAnchoring.current = stop;
    html.setAttribute("data-feed-anchoring", "");
    const started = performance.now();
    const follow = () => {
      if (saved.element.closest("[hidden], [inert]") || stopped) { stop(); return; }
      // Follow the clicked heading while the preceding section closes above it.
      const delta = saved.element.getBoundingClientRect().top - saved.top;
      if (Math.abs(delta) > .1) window.scrollBy({ top: delta, behavior: "instant" });
      if (performance.now() - started < duration + 32 && duration) frame = requestAnimationFrame(follow);
      else stop();
    };
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) window.addEventListener(event, stop, { capture: true, passive: true });
    follow();
    return stop;
  }, [openId]);
  return <ul id="project-feed-projects" className="feed-projects">
    {projects.map((preview, index) => <HomepageCard key={preview.id} preview={preview} priorityMedia={index === 0} ready={ready} open={openId === preview.id}
      onToggle={element => {
        stopAnchoring.current();
        anchor.current = { element, top: element.getBoundingClientRect().top };
        setOpenId(current => current === preview.id ? null : preview.id);
      }} />)}
  </ul>;
}
