import { PortfolioFooter } from "@/components/portfolio-footer";
import { PortfolioContent } from "@/components/portfolio-content";
import { PortfolioPlayer } from "@/components/portfolio-player";
import { HomepageBio } from "@/components/homepage-bio";
import { ProjectFeed } from "@/components/project-feed";
import { DesignInspector, InspectableText } from "@/components/design-inspector";

const CONTACT_LINKS = [
  { label: "Twitter", href: "https://x.com/liammm" },
  { label: "Instagram", href: "https://instagram.com/lliamfennell" },
  { label: "Cosmos", href: "https://cosmos.so/notliam" },
  { label: "Github", href: "https://github.com/lliamfennell" },
];

function ContactLinks() {
  return (
    <div className="portfolio-contact homepage-contact text-captionSerif">
      <a className="portfolio-link-strong" href="mailto:info@fennell.cv"><InspectableText>info@fennell.cv</InspectableText></a>
      <div className="portfolio-socials">
        {CONTACT_LINKS.map(link => <a key={link.label} href={link.href} target="_blank" rel="noreferrer"><InspectableText>{link.label}</InspectableText></a>)}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <DesignInspector><main className="portfolio-v2 portfolio-v4" data-page-frame>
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
        <header className="portfolio-intro"><HomepageBio infoPlaceholder /></header>
        <ContactLinks />
      </>} />
    </main></DesignInspector>
  );
}
