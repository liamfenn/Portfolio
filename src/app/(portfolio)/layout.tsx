import { PaletteToy } from "@/components/palette-toy";
import { SharedPortfolioFooter as PortfolioFooter } from "@/components/portfolio-footer";
import { PortfolioInfoLayout } from "@/components/portfolio-info-layout";
import { PortfolioContent } from "@/components/portfolio-content";
import { SharedPortfolioPlayer as PortfolioPlayer } from "@/components/portfolio-player";
import { PortfolioLiveData } from "@/components/portfolio-live-data";
import { HomepageBio, PortfolioInfoBio } from "@/components/homepage-bio";
import { ProjectFeed } from "@/components/project-feed";
import { AgentPortfolio } from "@/components/agent-portfolio";
import { PortfolioCollections } from "@/components/portfolio-collections";
import { CONTACT_LINKS, PORTFOLIO_PROFILE } from "@/lib/portfolio-profile";
import type { ReactNode } from "react";
import { DesignInspector, InspectableText } from "@/components/design-inspector";

function ContactLinks() {
  return (
    <div className="portfolio-contact homepage-contact text-bodySerif">
      <a className="portfolio-link-strong" href="mailto:info@fennell.cv"><InspectableText>info@fennell.cv</InspectableText></a>
      <div className="portfolio-socials">
        {CONTACT_LINKS.map(link => <a key={link.label} href={link.href} target="_blank" rel="noreferrer"><InspectableText>{link.label}</InspectableText></a>)}
      </div>
    </div>
  );
}

function ListeningSection() {
  return <section className="portfolio-listening" aria-label="Listening">
    <p className="text-bodySerif"><InspectableText>{PORTFOLIO_PROFILE.listening}</InspectableText></p>
    <PortfolioPlayer collection />
  </section>;
}

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return (
    <DesignInspector><PortfolioLiveData><main id="portfolio-top" className="portfolio-v2 portfolio-v4" data-page-frame>
      <PortfolioContent work={<>
        <header className="portfolio-intro portfolio-reading"><h1 className="sr-only">Liam Fennell — Product Designer</h1><HomepageBio /></header>
        <ProjectFeed />
        <div className="portfolio-endmatter portfolio-reading"><ContactLinks /></div>
        <PortfolioPlayer />
        <PortfolioFooter />
      </>} info={<PortfolioInfoLayout content={<>
          <header className="portfolio-intro"><h1 className="sr-only">About Liam Fennell</h1><PortfolioInfoBio /></header>
          <PortfolioCollections />
        </>} contacts={<ContactLinks />} listening={<ListeningSection />} player={<PortfolioPlayer />} footer={<PortfolioFooter placement="info" />} />} markdown={<AgentPortfolio />} />
      <PaletteToy />
      {children}
    </main></PortfolioLiveData></DesignInspector>
  );
}
