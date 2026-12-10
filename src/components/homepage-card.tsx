"use client";

import { useEffect, useState } from "react";
import { ProjectFocusDetails } from "@/components/project-details";
import { useColorScramble } from "@/hooks/use-color-scramble";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion-preference";
import { FILTER_SCRAMBLE } from "@/lib/text-scramble";
import Image from "next/image";
import type { ProjectPreview } from "@/lib/project-previews";
import { ProjectPreviewVideo } from "@/components/project-preview-video";
import { mediaUrl } from "@/lib/media-delivery";
import { InspectableText } from "@/components/design-inspector";
import { useImageLoading } from "@/hooks/use-image-loading";
import { Skeleton } from "@/components/skeleton";

export function HomepageCard({ preview, priorityMedia = false, ready, open, onToggle }: {
  preview: ProjectPreview; priorityMedia?: boolean; ready: boolean; open: boolean; onToggle: (heading: HTMLElement) => void;
}) {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  const reducedMotion = useReducedMotionPreference();
  const label = open ? "- Less" : "+ More";
  const { ref } = useColorScramble({ ...FILTER_SCRAMBLE, text: label, ignore: [], playOnMount: false, speed: reducedMotion ? 0 : FILTER_SCRAMBLE.speed });
  useEffect(() => {
    if (open || !present) return;
    // Match the grid's token duration; keep closing content mounted until it finishes.
    const value = getComputedStyle(document.documentElement).getPropertyValue("--project-layout-duration").trim();
    const duration = reducedMotion ? 0 : parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
    const timer = window.setTimeout(() => setPresent(false), duration);
    return () => window.clearTimeout(timer);
  }, [open, present, reducedMotion]);
  const { attachImage, pending, failed, onLoad, onError } = useImageLoading(preview.media?.kind === "image" ? preview.media.src : undefined);
  return <li data-project-id={preview.id} data-project-label={preview.label} className="project-preview homepage-card" data-company={preview.company}>
    <details className="feed-project-details" open={present} name={ready ? undefined : "projects"} data-ready={ready || undefined} data-expanded={open}>
      <summary className="feed-project-heading text-captionSans" aria-expanded={ready ? open : undefined} aria-controls={`project-details-${preview.id}`}
        onClick={event => { if (ready) { event.preventDefault(); onToggle(event.currentTarget); } }}>
        <span className="feed-project-date"><InspectableText>{`${preview.quarter ? `Q${preview.quarter} ` : ""}${String(preview.year).slice(-2)}`}</InspectableText></span>
        <h2 className="feed-project-title text-captionSans"><span className="sr-only">{preview.company}: </span><InspectableText>{preview.label}</InspectableText></h2>
        <span className="feed-project-more">
          <span className="feed-project-native-more"><InspectableText>+ More</InspectableText></span>
          <span className="feed-project-native-less"><InspectableText>- Less</InspectableText></span>
          <span className="feed-project-animated-label"><InspectableText text={label}><span className="sr-only">{label}</span><span ref={ref} aria-hidden="true">{label}</span></InspectableText></span>
        </span>
      </summary>
      <div id={`project-details-${preview.id}`} className="feed-project-expansion" inert={ready && !open} aria-hidden={ready && !open}>
        <div className="feed-project-expansion-clip"><ProjectFocusDetails preview={preview} inline /></div>
      </div>
    </details>
    <div className="project-preview-link homepage-card-media-frame" data-media-kind={preview.media?.kind ?? "placeholder"}>
      <span className="homepage-project-media" data-media-alpha={preview.media?.kind === "video" && preview.media.alpha ? "" : undefined}>
        {preview.media?.kind === "video" && <ProjectPreviewVideo asset={preview.media} priority={priorityMedia} />}
        {preview.media?.kind === "image" && <>
          <Skeleton active={pending} />
          <Image ref={attachImage} onLoad={onLoad} onError={onError} className={failed ? "loading-image-error" : undefined}
            src={mediaUrl(preview.media.src)} alt={preview.media.alt} unoptimized={preview.media.unoptimized} fill sizes="(max-width: 767px) 100vw, 700px" style={{ objectFit: "cover" }} />
        </>}
      </span>
    </div>
  </li>;
}
