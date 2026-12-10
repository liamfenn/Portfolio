import { InspectableText } from "@/components/design-inspector";
import type { ProjectPreview } from "@/lib/project-previews";

function FocusText({ text }: { text: string }) {
  return <InspectableText text={text}><span className="project-focus-text" data-focus-text={text}>{text}</span></InspectableText>;
}

export function ProjectFocusDetails({ preview, inline = false }: { preview: ProjectPreview; inline?: boolean }) {
  return <div className={`project-focus-details text-bodySans${inline ? " homepage-project-details" : ""}`}>
    {preview.description && <p className="project-focus-summary text-bodySerif"><InspectableText>{preview.description}</InspectableText></p>}
    <ProjectCredits preview={preview} textStyle="text-bodySans" />
  </div>;
}

export function ProjectCredits({ preview, textStyle = "text-captionSans" }: { preview: ProjectPreview; textStyle?: string }) {
  if (!preview.team?.length && !preview.tech?.length) return null;
  return <div className={`project-focus-credits ${textStyle}`}>
    {Boolean(preview.team?.length) && <div className="project-focus-team">
      <h3 className={textStyle}><FocusText text="Contributors" /></h3>
      <ul>{preview.team!.map(member => <li key={member.href}>
        <a href={member.href} target="_blank" rel="noreferrer"><FocusText text={member.name} /></a>
      </li>)}</ul>
    </div>}
    {Boolean(preview.tech?.length) && <div className="project-focus-tech">
      <h3 className={textStyle}><FocusText text="Stack" /></h3>
      <ul>{preview.tech!.map(technology => <li key={technology}><FocusText text={technology} /></li>)}</ul>
    </div>}
  </div>;
}

