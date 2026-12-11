import { PROJECTS } from "./portfolio-projects";
import { CONTACT_LINKS, COSMOS_COLLECTIONS, PORTFOLIO_PROFILE, portfolioBioParts } from "./portfolio-profile";
import type { PortfolioMediaAsset } from "./media-assets";

export const AGENT_READING_INTRO = "An agent-readable version of my portfolio: the same background, design approach and work, with full project descriptions, credits and downloadable media.";

export type AgentFile = { label: string; url: string; downloadUrl: string; format: string; width: number; height: number; alpha?: boolean };
export const absoluteUrl = (path: string, origin: string) => new URL(path, origin).href;

function file(label: string, source: string, format: string, width: number, height: number, origin: string, alpha = false): AgentFile {
  const url = absoluteUrl(source, origin);
  const download = new URL(url);
  if (download.hostname.endsWith(".public.blob.vercel-storage.com")) download.searchParams.set("download", "1");
  return { label, url, downloadUrl: download.href, format, width, height, ...(alpha ? { alpha: true } : {}) };
}

export function projectFiles(media: PortfolioMediaAsset, origin: string): AgentFile[] {
  if (media.kind === "image") return [file("Image", media.src, media.src.split(".").at(-1) ?? "image", media.width, media.height, origin)];
  const posters = media.posters?.length ? media.posters : [{ width: media.width, src: media.poster }];
  return [
    ...posters.map(poster => file("Poster", poster.src, "webp", poster.width, Math.round(poster.width * media.height / media.width), origin, media.alpha)),
    ...media.renditions.flatMap(rendition => {
      const height = Math.round(rendition.width * media.height / media.width);
      return [
        ...(rendition.h264 ? [file("MP4", rendition.h264, "mp4", rendition.width, height, origin)] : []),
        ...(rendition.webmAlpha ? [file("Transparent WebM", rendition.webmAlpha, "webm", rendition.width, height, origin, true)] : []),
        ...(rendition.hevcAlpha ? [file("Transparent MOV", rendition.hevcAlpha, "mov", rendition.width, height, origin, true)] : []),
      ];
    }),
  ];
}

export function agentProjects(origin: string) {
  return PROJECTS.map(project => ({
    id: project.id, title: project.label, company: project.company, companyUrl: project.companyHref,
    period: project.period, year: project.year, quarter: project.quarter,
    description: project.description ?? "Description not yet published.",
    tools: project.tech ?? [], contributors: project.team ?? [],
    markdownUrl: absoluteUrl(`/projects/${project.id}.md`, origin),
    pageUrl: absoluteUrl(`/agents#project-${project.id}`, origin),
    media: project.media ? {
      kind: project.media.kind, alt: project.media.alt, width: project.media.width, height: project.media.height,
      ...(project.media.kind === "video" ? { durationSeconds: project.media.duration, framesPerSecond: project.media.frameRate } : {}),
      files: projectFiles(project.media, origin),
    } : null,
  }));
}
export type AgentProject = ReturnType<typeof agentProjects>[number];

export function agentProfile(origin: string) {
  return {
    ...PORTFOLIO_PROFILE, summary: portfolioBioParts().map(part => part.text).join(""), links: CONTACT_LINKS,
    collections: COSMOS_COLLECTIONS.map(collection => ({ title: collection.title, count: collection.count, url: collection.href, coverUrl: absoluteUrl(collection.image, origin) })),
    files: { index: absoluteUrl("/llms.txt", origin), full: absoluteUrl("/llms-full.txt", origin), json: absoluteUrl("/profile.json", origin) },
    projects: agentProjects(origin),
  };
}

const md = (value: string) => value.replace(/[\\[\]]/g, "\\$&");
const link = (label: string, url: string) => `[${md(label)}](${url})`;

export function projectMarkdown(project: AgentProject) {
  return [
    `# ${project.title}`, "",
    `- ID: ${project.id}`, `- Company: ${link(project.company, project.companyUrl)}`, `- Period: ${project.period}`,
    `- Portfolio entry: ${project.pageUrl}`, "", project.description, "",
    ...(project.tools.length ? [`## Tools`, "", project.tools.join(", "), ""] : []),
    ...(project.contributors.length ? ["## Contributors", "", ...project.contributors.map(person => `- ${link(person.name, person.href)}`), ""] : []),
    ...(project.media ? [
      "## Media", "", project.media.alt, "",
      `- Type: ${project.media.kind}`,
      ...(project.media.durationSeconds ? [`- Duration: ${project.media.durationSeconds} seconds`] : []),
      ...(project.media.framesPerSecond ? [`- Frame rate: ${project.media.framesPerSecond} fps`] : []),
      "", ...project.media.files.map(file => `- ${link(`${file.label}, ${file.width} × ${file.height}`, file.url)} — ${file.format}${file.alpha ? ", alpha" : ""}; ${link("download", file.downloadUrl)}`), "",
    ] : []),
  ].join("\n");
}

export function portfolioMarkdown(origin: string, full = false) {
  const profile = agentProfile(origin);
  const intro = [
    `# ${profile.name}`, "", `> ${profile.title} at ${profile.employer}, working on ${profile.product}. Based in ${profile.location}.`, "",
    AGENT_READING_INTRO, "",
    portfolioBioParts().map(part => part.href ? link(part.text, part.href) : part.text).join(""), "",
    `${profile.name.split(" ")[0]} also runs ${link(profile.practice.name, profile.practice.url)}, ${profile.practice.description.charAt(0).toLowerCase()}${profile.practice.description.slice(1)} ${profile.practice.availability}`, "",
    "## Approach", "", ...profile.approach.flatMap(paragraph => [paragraph, ""]),
    "## Collections", "", profile.references, "", ...profile.collections.map(collection => `- ${link(collection.title, collection.url)} · ${collection.count}`), "",
    "## Listening", "", profile.listening, "", link("Spotify", "https://open.spotify.com"), "",
    "## Contact", "", `- Email: ${link(profile.email, `mailto:${profile.email}`)}`, `- Website: ${profile.website}`,
    ...profile.links.map(item => `- ${link(item.label, item.href)}`), "",
    "## Files", "", `- ${link("Agent reading view", absoluteUrl("/agents", origin))}`,
    `- ${link("Index and overview", profile.files.index)}`, `- ${link("Full portfolio with every project and media file", profile.files.full)}`, `- ${link("Structured profile and media manifest (JSON)", profile.files.json)}`, "",
    "## Reading the work", "",
    "Project IDs distinguish separate studies with the same title. Dates refer to the work shown. Descriptions and contributor credits are shared with the visual portfolio. An omitted contributor list means no list has been published.", "",
    "Preview an image or the smallest poster first. Download a video when motion is relevant; MP4 is the broadly compatible option. Transparent WebM and MOV files are provided where available. Files are published delivery exports, not editable project sources.", "",
    "## Selected work", "", ...profile.projects.map(project => `- ${link(`${project.company} — ${project.title} (${project.id})`, project.markdownUrl)} · ${project.period}${full ? "" : ` · ${project.description}`}`), "",
  ];
  if (full) intro.push(...profile.projects.map(project => projectMarkdown(project).replace(/^# /, "## ").replace(/^## (Tools|Contributors|Media)$/gm, "### $1")), "## Colophon", "", "Set in ABC Otto, ABC Oracle and, on the agent reading page, Geist Mono. Built with Next.js, React and TypeScript. Hosted on Vercel.", "");
  return intro.join("\n");
}
