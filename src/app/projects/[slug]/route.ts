import { agentProjects, projectMarkdown } from "@/lib/agent-portfolio";
import { markdownResponse } from "@/lib/agent-response";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = agentProjects(new URL(request.url).origin).find(project => `${project.id}.md` === slug);
  if (!project) return new Response("Project not found\n", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return markdownResponse(projectMarkdown(project), request, slug);
}
