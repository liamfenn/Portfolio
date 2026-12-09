"use client";

import Image from "next/image";
import type { ProjectPreview } from "@/lib/project-previews";
import { ProjectPreviewVideo } from "@/components/project-preview-video";
import { mediaUrl } from "@/lib/media-delivery";
import { InspectableText } from "@/components/design-inspector";
import { useImageLoading } from "@/hooks/use-image-loading";
import { Skeleton } from "@/components/skeleton";

export function HomepageCard({ preview, priorityMedia = false }: { preview: ProjectPreview; priorityMedia?: boolean }) {
  const { attachImage, pending, failed, onLoad, onError } = useImageLoading(preview.media?.kind === "image" ? preview.media.src : undefined);
  return <li data-project-id={preview.id} data-project-label={preview.label} className="project-preview homepage-card" data-company={preview.company}>
    <h2 className="sr-only"><InspectableText>{preview.company}: {preview.label}</InspectableText></h2>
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
