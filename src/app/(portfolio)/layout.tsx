import { SharedPortfolioFooter as PortfolioFooter } from "@/components/portfolio-footer";
import { PortfolioContent } from "@/components/portfolio-content";
import { SharedPortfolioPlayer as PortfolioPlayer } from "@/components/portfolio-player";
import { PortfolioLiveData } from "@/components/portfolio-live-data";
import { HomepageBio, PortfolioInfoBio } from "@/components/homepage-bio";
import { ProjectFeed } from "@/components/project-feed";
import { AgentPortfolio } from "@/components/agent-portfolio";
import { PortfolioCollections } from "@/components/portfolio-collections";
import { CONTACT_LINKS } from "@/lib/portfolio-profile";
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

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return (
    <DesignInspector><PortfolioLiveData><main id="portfolio-top" className="portfolio-v2 portfolio-v4" data-page-frame>
      <PortfolioContent work={<>
        <header className="portfolio-intro">
          <h1 className="sr-only">Liam Fennell — Product Designer</h1>
          <HomepageBio />
        </header>
        <ProjectFeed />
        <ContactLinks />
        <PortfolioPlayer />
        <PortfolioFooter />
      </>} info={<>
        <div className="portfolio-info-main">
          <header className="portfolio-intro"><h1 className="sr-only">About Liam Fennell</h1><PortfolioInfoBio /></header>
          <PortfolioCollections />
        </div>
        <ContactLinks />
        <PortfolioPlayer />
        <PortfolioFooter placement="info" />
      </>} markdown={<AgentPortfolio />} />
      {children}
    </main></PortfolioLiveData></DesignInspector>
  );
}
