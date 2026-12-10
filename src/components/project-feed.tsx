import { ProjectFeedList } from "@/components/project-feed-list";
import { PROJECTS } from "@/lib/portfolio-projects";
export { PROJECTS } from "@/lib/portfolio-projects";

export function ProjectFeed() {
  return <section className="portfolio-feed" aria-label="Selected work">
    <ProjectFeedList projects={PROJECTS} />
  </section>;
}
