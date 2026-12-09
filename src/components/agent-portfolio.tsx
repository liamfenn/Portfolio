import { InspectableText } from "@/components/design-inspector";
import { AgentDocumentActions } from "@/components/agent-document-actions";
import { agentProjects, type AgentFile } from "@/lib/agent-portfolio";
import { CONTACT_LINKS, COSMOS_COLLECTIONS, PORTFOLIO_PROFILE as profile } from "@/lib/portfolio-profile";
import { geistMono } from "@/lib/portfolio-fonts";
import type { CSSProperties, ReactNode } from "react";

const projects = agentProjects(profile.website);
const companies = [...new Set(projects.map(project => project.company))];

function primaryFiles(files: AgentFile[]) {
  const poster = files.find(file => file.label === "Poster");
  const video = files.filter(file => file.format === "mp4").at(-1);
  const image = files.find(file => file.label === "Image");
  return [image, poster, video].filter((file): file is AgentFile => Boolean(file));
}
function NumberGutter() { return <span className="agent-row-number" aria-hidden="true" />; }
function Row({ children, depth = 0, blank = false }: { children?: ReactNode; depth?: number; blank?: boolean }) {
  return <div className="agent-row" style={{ "--agent-row-depth": depth } as CSSProperties} aria-hidden={blank || undefined}>
    <NumberGutter /><div className="agent-row-content">{children}</div>
  </div>;
}
function Heading({ level = 2, children }: { level?: 1 | 2 | 3; children: ReactNode }) {
  const Tag = `h${level}` as "h1" | "h2" | "h3";
  return <Tag><span className="agent-md-mark" aria-hidden="true">{"#".repeat(level)} </span><InspectableText>{children}</InspectableText></Tag>;
}
function MarkdownLink({ href, children, download }: { href: string; children: ReactNode; download?: boolean }) {
  return <><span className="agent-md-mark" aria-hidden="true">[</span><a href={href.startsWith(profile.website) ? href.slice(profile.website.length) || "/" : href} download={download || undefined}><InspectableText>{children}</InspectableText></a><span className="agent-md-mark" aria-hidden="true">]</span></>;
}

export function AgentPortfolio() {
  return <article className={`agent-document text-bodyMono ${geistMono.variable}`} aria-label="Liam Fennell in Markdown">
    <header className="agent-document-toolbar">
      <div className="agent-document-file"><InspectableText>liam.md</InspectableText><span className="agent-muted"><InspectableText>Markdown · UTF-8</InspectableText></span></div>
      <AgentDocumentActions />
    </header>
    <div className="agent-lines">
      <Row><Heading level={1}>Liam Fennell</Heading></Row>
      <Row blank />
      <Row><InspectableText>Staff Product Designer at Shopify, working between pixels and code on Shop. Based in Atlanta, Georgia.</InspectableText></Row>
      <Row blank />
      <Row><InspectableText>A text-first version of my portfolio. Expand a project for its description, credits and files, or read everything in one Markdown file.</InspectableText></Row>
      <Row blank />
      <Row><Heading>Profile</Heading></Row>
      <Row depth={1}><InspectableText>Currently: </InspectableText><MarkdownLink href={profile.employerUrl}>Shopify</MarkdownLink><InspectableText> / </InspectableText><MarkdownLink href={profile.productUrl}>Shop</MarkdownLink><InspectableText> · since July 2025</InspectableText></Row>
      <Row depth={1}><InspectableText>Previously: </InspectableText><MarkdownLink href={profile.previous.url}>OpenPurpose</MarkdownLink><InspectableText>, designing for </InspectableText><MarkdownLink href="https://bird.com/">Bird</MarkdownLink><InspectableText>, </InspectableText><MarkdownLink href="https://plasticity.xyz/">Plasticity</MarkdownLink><InspectableText>, and others.</InspectableText></Row>
      <Row depth={1}><InspectableText>Practice: </InspectableText><MarkdownLink href={profile.practice.url}>Milk Tooth</MarkdownLink><InspectableText> — a small creative practice and idea incubator. Not open for new business.</InspectableText></Row>
      <Row depth={1}><InspectableText>Collections: </InspectableText>{COSMOS_COLLECTIONS.map((collection, index) => <span key={collection.title}>{index > 0 && <InspectableText> </InspectableText>}<MarkdownLink href={collection.href}>{collection.title}</MarkdownLink></span>)}</Row>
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
      <Row><Heading>Colophon</Heading></Row>
      <Row depth={1}><InspectableText>ABC Otto, ABC Oracle and Geist Mono. Next.js, React and TypeScript. Hosted on Vercel.</InspectableText></Row>
      <Row blank />
    </div>
  </article>;
}
