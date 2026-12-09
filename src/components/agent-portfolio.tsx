import localFont from "next/font/local";
import { InspectableText } from "@/components/design-inspector";
import { AgentDocumentActions } from "@/components/agent-document-actions";
import { agentProjects, type AgentFile } from "@/lib/agent-portfolio";
import { CONTACT_LINKS, PORTFOLIO_PROFILE as profile } from "@/lib/portfolio-profile";
import type { ReactNode } from "react";

const geistMono = localFont({ src: "../../public/fonts/GeistMono-Regular.ttf", variable: "--font-geist-mono", weight: "400", style: "normal", display: "swap", preload: false });
const projects = agentProjects(profile.website);

function primaryFiles(files: AgentFile[]) {
  const selected = new Map<string, AgentFile>();
  for (const file of files) {
    const previous = selected.get(file.label);
    if (!previous || (file.label === "Poster" ? file.width < previous.width : file.width > previous.width)) selected.set(file.label, file);
  }
  return [...selected.values()];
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
    <div className="agent-document-file"><InspectableText>liam.md</InspectableText><span className="agent-muted"><InspectableText>Markdown · UTF-8</InspectableText></span></div>
    <AgentDocumentActions />
    <section>
      <Heading level={1}>Liam Fennell</Heading>
      <p><InspectableText>Staff Product Designer at Shopify, working between pixels and code on Shop. Based in Atlanta, Georgia.</InspectableText></p>
      <p><InspectableText>This is the text version of my portfolio. The same work, with full descriptions, collaborators and files you can read without playing a video.</InspectableText></p>
    </section>
    <section>
      <Heading>Profile</Heading>
      <ul>
        <li><InspectableText>Currently: Staff Product Designer at </InspectableText><MarkdownLink href={profile.employerUrl}>Shopify</MarkdownLink><InspectableText>, working on </InspectableText><MarkdownLink href={profile.productUrl}>Shop</MarkdownLink></li>
        <li><InspectableText>Previously: </InspectableText><MarkdownLink href={profile.previous.url}>OpenPurpose</MarkdownLink><InspectableText>, designing interfaces for </InspectableText><MarkdownLink href="https://bird.com/">Bird</MarkdownLink><InspectableText>, </InspectableText><MarkdownLink href="https://plasticity.xyz/">Plasticity</MarkdownLink><InspectableText>, and others.</InspectableText></li>
        <li><InspectableText>Practice: </InspectableText><MarkdownLink href={profile.practice.url}>Milk Tooth</MarkdownLink><InspectableText>, a small creative practice and idea incubator. Not open for new business.</InspectableText></li>
        <li><InspectableText>Location: Atlanta, Georgia · America/New_York</InspectableText></li>
      </ul>
    </section>
    <section>
      <Heading>Read this site</Heading>
      <ul className="agent-file-index">
        <li><MarkdownLink href="/llms.txt">/llms.txt</MarkdownLink><InspectableText> — a short overview and project index</InspectableText></li>
        <li><MarkdownLink href="/llms-full.txt">/llms-full.txt</MarkdownLink><InspectableText> — the complete portfolio in one request</InspectableText></li>
        <li><MarkdownLink href="/profile.json">/profile.json</MarkdownLink><InspectableText> — structured profile, projects and media manifest</InspectableText></li>
      </ul>
      <p><InspectableText>Project IDs distinguish studies with the same title. Start with an image or the smallest poster; download video when motion matters. The files below are delivery exports, with transparent versions where available.</InspectableText></p>
    </section>
    <section>
      <Heading>Selected work</Heading>
      <ol className="agent-project-index">
        {projects.map(project => <li key={project.id}><MarkdownLink href={`#project-${project.id}`}>{project.company} — {project.title}</MarkdownLink><span className="agent-muted"> <InspectableText>{project.id}</InspectableText></span></li>)}
      </ol>
    </section>
    {projects.map(project => <section id={`project-${project.id}`} key={project.id} className="agent-project">
      <Heading level={3}>{project.title}</Heading>
      <p className="agent-muted"><MarkdownLink href={project.companyUrl}>{project.company}</MarkdownLink><InspectableText> · {project.period} · {project.id}</InspectableText></p>
      <p><InspectableText>{project.description}</InspectableText></p>
      {project.tools.length > 0 && <p><span className="agent-muted"><InspectableText>Tools: </InspectableText></span><InspectableText>{project.tools.join(", ")}</InspectableText></p>}
      {project.contributors.length > 0 && <p><span className="agent-muted"><InspectableText>Contributors: </InspectableText></span>{project.contributors.map((person, index) => <span key={person.name}>{index > 0 && <InspectableText>, </InspectableText>}<MarkdownLink href={person.href}>{person.name}</MarkdownLink></span>)}</p>}
      {project.media && <>
        <p><span className="agent-muted"><InspectableText>Media: </InspectableText></span><InspectableText>{project.media.alt}</InspectableText></p>
        <p className="agent-muted"><InspectableText>{[`${project.media.width} × ${project.media.height}`, project.media.durationSeconds && `${project.media.durationSeconds}s`, project.media.framesPerSecond && `${project.media.framesPerSecond}fps`].filter(Boolean).join(" · ")}</InspectableText></p>
        <ul className="agent-media-files">
          {primaryFiles(project.media.files).map(file => <li key={file.url}>
            <MarkdownLink href={file.downloadUrl} download>{file.label} · {file.width}px</MarkdownLink>
          </li>)}
        </ul>
        {project.media.files.length > 4 && <details className="agent-renditions"><summary><InspectableText>All media sizes</InspectableText></summary><ul>
          {project.media.files.map(file => <li key={file.url}><MarkdownLink href={file.downloadUrl} download>{file.label} · {file.width} × {file.height}</MarkdownLink></li>)}
        </ul></details>}
      </>}
      <p><MarkdownLink href={`/projects/${project.id}.md`}>Read this project as Markdown</MarkdownLink></p>
    </section>)}
    <section>
      <Heading>Contact & elsewhere</Heading>
      <ul><li><MarkdownLink href={`mailto:${profile.email}`}>{profile.email}</MarkdownLink></li>{CONTACT_LINKS.map(item => <li key={item.href}><MarkdownLink href={item.href}>{item.label}</MarkdownLink></li>)}</ul>
    </section>
    <section>
      <Heading>Colophon</Heading>
      <p><InspectableText>Set in ABC Otto, ABC Oracle and, on this page, Geist Mono. Built with Next.js, React and TypeScript. Hosted on Vercel.</InspectableText></p>
    </section>
  </article>;
}
