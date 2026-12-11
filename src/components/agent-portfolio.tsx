import { InspectableText } from "@/components/design-inspector";
import { AgentDocumentActions } from "@/components/agent-document-actions";
import { AGENT_READING_INTRO, agentProjects, type AgentFile } from "@/lib/agent-portfolio";
import { CONTACT_LINKS, COSMOS_COLLECTIONS, PORTFOLIO_PROFILE as profile, portfolioBioParts } from "@/lib/portfolio-profile";
import { geistMono } from "@/lib/portfolio-fonts";
import type { CSSProperties } from "react";
import { AgentRow as Row, AgentHeading as Heading, AgentLink as MarkdownLink, AgentNumberGutter as NumberGutter } from "@/components/agent-document-parts";
import { AgentFooter } from "@/components/agent-footer";

const projects = agentProjects(profile.website);
const companies = [...new Set(projects.map(project => project.company))];

function primaryFiles(files: AgentFile[]) {
  const poster = files.find(file => file.label === "Poster");
  const video = files.filter(file => file.format === "mp4").at(-1);
  const image = files.find(file => file.label === "Image");
  return [image, poster, video].filter((file): file is AgentFile => Boolean(file));
}

export function AgentPortfolio() {
  return <article className={`agent-document text-bodyMono ${geistMono.variable}`} aria-label="Liam Fennell in Markdown">
    <AgentDocumentActions />
    <div className="agent-lines">
      <Row><Heading level={1}>{profile.name}</Heading></Row>
      <Row blank />
      <Row><InspectableText>{AGENT_READING_INTRO}</InspectableText></Row>
      <Row blank />
      <Row><Heading>Profile</Heading></Row>
      <Row>{portfolioBioParts().map((part, index) => part.href ? <MarkdownLink key={index} href={part.href}>{part.text}</MarkdownLink> : <InspectableText key={index}>{part.text}</InspectableText>)}</Row>
      <Row blank />
      <Row depth={1}><InspectableText>{profile.employer} since {new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${profile.startedAt}-01T12:00:00Z`))}.</InspectableText></Row>
      <Row depth={1}><InspectableText>Based in {profile.location} · {profile.timezone}</InspectableText></Row>
      <Row depth={1}><InspectableText>Practice: </InspectableText><MarkdownLink href={profile.practice.url}>{profile.practice.name}</MarkdownLink><InspectableText> — {profile.practice.description} {profile.practice.availability}</InspectableText></Row>
      <Row blank />
      <Row><Heading>Approach</Heading></Row>
      {profile.approach.map(paragraph => <div key={paragraph}><Row><InspectableText>{paragraph}</InspectableText></Row><Row blank /></div>)}
      <Row><Heading>References</Heading></Row>
      <Row><InspectableText>{profile.references}</InspectableText></Row>
      <Row blank />
      {COSMOS_COLLECTIONS.map(collection => <Row depth={1} key={collection.title}><span className="agent-md-mark" aria-hidden="true">- </span><MarkdownLink href={collection.href}>{collection.title}</MarkdownLink><span className="agent-muted"><InspectableText> · {collection.count}</InspectableText></span></Row>)}
      <Row blank />
      <Row><Heading>Files</Heading></Row>
      <Row depth={1}><MarkdownLink href="/llms.txt">/llms.txt</MarkdownLink><InspectableText> — profile and project index</InspectableText></Row>
      <Row depth={1}><MarkdownLink href="/llms-full.txt">/llms-full.txt</MarkdownLink><InspectableText> — everything in one request</InspectableText></Row>
      <Row depth={1}><MarkdownLink href="/profile.json">/profile.json</MarkdownLink><InspectableText> — structured profile and media manifest</InspectableText></Row>
      <Row blank />
      <Row><Heading>Work</Heading></Row>
      {companies.map(company => <div className="agent-company" key={company}>
        <Row depth={1}><Heading level={3}>{company}</Heading></Row>
        {projects.filter(project => project.company === company).map(project => <details id={`project-${project.id}`} key={project.id} className="agent-project">
          <summary className="agent-row" style={{ "--agent-row-depth": 2 } as CSSProperties}>
            <NumberGutter /><span className="agent-row-content"><span className="agent-disclosure" aria-hidden="true" /><span className="agent-project-title"><InspectableText>{project.title}</InspectableText></span><span className="agent-muted"><InspectableText> · {project.period}</InspectableText></span></span>
          </summary>
          <Row depth={3}><InspectableText>{project.description}</InspectableText></Row>
          {project.tools.length > 0 && <Row depth={3}><span className="agent-muted"><InspectableText>Tools: </InspectableText></span><InspectableText>{project.tools.join(", ")}</InspectableText></Row>}
          {project.contributors.length > 0 && <Row depth={3}><span className="agent-muted"><InspectableText>With: </InspectableText></span>{project.contributors.map((person, index) => <span key={person.name}>{index > 0 && <InspectableText>, </InspectableText>}<MarkdownLink href={person.href}>{person.name}</MarkdownLink></span>)}</Row>}
          {project.media && <Row depth={3}><span className="agent-muted"><InspectableText>Files: </InspectableText></span>{primaryFiles(project.media.files).map((file, index) => <span key={file.url}>{index > 0 && <InspectableText> </InspectableText>}<MarkdownLink href={file.downloadUrl} download>{file.label === "MP4" ? "Video" : file.label}</MarkdownLink></span>)}<InspectableText> </InspectableText><MarkdownLink href={`/projects/${project.id}.md`}>Project.md</MarkdownLink></Row>}
          <Row depth={3}><span className="agent-muted"><InspectableText>ID: {project.id}</InspectableText></span></Row>
          <Row blank />
        </details>)}
        <Row blank />
      </div>)}
      <Row><Heading>Contact & elsewhere</Heading></Row>
      <Row depth={1}><MarkdownLink href={`mailto:${profile.email}`}>{profile.email}</MarkdownLink></Row>
      <Row depth={1}>{CONTACT_LINKS.map((item, index) => <span key={item.href}>{index > 0 && <InspectableText> </InspectableText>}<MarkdownLink href={item.href}>{item.label}</MarkdownLink></span>)}</Row>
      <Row blank />
      <AgentFooter />
    </div>
  </article>;
}
