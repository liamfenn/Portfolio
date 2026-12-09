import { HomepageCard } from "@/components/homepage-card";
import { PROJECT_PREVIEWS } from "@/lib/project-previews";
import { placeNewProjects } from "@/lib/project-order";
import { arrangeProjectGrid } from "@/lib/project-arrangement";
import featuredOrder from "@/lib/featured-order.json";

export const PROJECTS = arrangeProjectGrid(placeNewProjects(PROJECT_PREVIEWS.filter(project => project.media), featuredOrder.order), 1);

export function ProjectFeed() {
  return <section className="portfolio-feed" aria-label="Selected work">
    <ul id="project-feed-projects" className="feed-projects">
      {PROJECTS.map((preview, index) => <HomepageCard key={preview.id} preview={preview} priorityMedia={index === 0} />)}
    </ul>
  </section>;
}
