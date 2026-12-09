import { agentProfile } from "@/lib/agent-portfolio";
import { AGENT_LINK_HEADER } from "@/lib/agent-discovery";

export function GET(request: Request) {
  return Response.json(agentProfile(new URL(request.url).origin), { headers: { Link: AGENT_LINK_HEADER, "Cache-Control": "public, max-age=0, must-revalidate", "X-Content-Type-Options": "nosniff" } });
}
