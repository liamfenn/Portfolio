import { Fragment } from "react";
import { InspectableText } from "@/components/design-inspector";
import { HomepageCard } from "@/components/homepage-card";
import { PortfolioCollections } from "@/components/portfolio-collections";
import { PORTFOLIO_PROFILE } from "@/lib/portfolio-profile";
import { PROJECTS } from "@/lib/portfolio-projects";
export { PROJECTS } from "@/lib/portfolio-projects";

export function ProjectFeed() {
  return <section className="portfolio-feed" aria-label="Selected work">
    <ul id="project-feed-projects" className="feed-projects">
      {PROJECTS.map((preview, index) => <Fragment key={preview.id}>
        <HomepageCard preview={preview} priorityMedia={index === 0} />
        {index + 1 === 4 && <li className="portfolio-inspiration">
          <p className="portfolio-reading text-bodySerif"><InspectableText>{PORTFOLIO_PROFILE.references}</InspectableText></p>
          <PortfolioCollections />
        </li>}
      </Fragment>)}
    </ul>
  </section>;
}
