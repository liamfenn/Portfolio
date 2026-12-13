import { HomepageCard } from "@/components/homepage-card";
import { PROJECTS } from "@/lib/portfolio-projects";
export { PROJECTS } from "@/lib/portfolio-projects";

export function ProjectFeed() {
  return <section className="portfolio-feed" aria-label="Selected work">
    <ul id="project-feed-projects" className="feed-projects">
      {PROJECTS.map((preview, index) => (
        <HomepageCard key={preview.id} preview={preview} priorityMedia={index === 0} />
      ))}
    </ul>
  </section>;
}
