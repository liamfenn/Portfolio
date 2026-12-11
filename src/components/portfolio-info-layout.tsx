"use client";

import type { ReactNode } from "react";
import { usePortfolioExperiments } from "@/components/portfolio-experiments";

export function PortfolioInfoLayout({ content, contacts, listening, player, footer }: {
  content: ReactNode; contacts: ReactNode; listening: ReactNode; player: ReactNode; footer: ReactNode;
}) {
  const { infoListeningLayout } = usePortfolioExperiments();
  return <div className="portfolio-info-layout" data-listening-layout={infoListeningLayout || undefined}>
    <div className="portfolio-info-main portfolio-reading">
      {content}
      {infoListeningLayout && <>{listening}{contacts}</>}
    </div>
    {!infoListeningLayout && <div className="portfolio-info-regular">
      <div className="portfolio-info-contacts">{contacts}</div>
      {player}
      {footer}
    </div>}
  </div>;
}
