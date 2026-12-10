import { NextResponse, type NextRequest } from "next/server";
import { agentDestination, AGENT_LINK_HEADER } from "@/lib/agent-discovery";

export function proxy(request: NextRequest) {
  const destination = agentDestination(request.nextUrl.pathname, request.headers.get("user-agent") ?? "", request.headers.get("accept") ?? "", request.headers.has("rsc") || request.headers.has("next-router-prefetch"));
  const url = request.nextUrl.clone();
  if (destination) url.pathname = destination;
  const response = destination ? NextResponse.redirect(url, 307) : NextResponse.next();
  response.headers.set("Link", AGENT_LINK_HEADER);
  response.headers.append("Vary", "Accept, User-Agent");
  if (destination) response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = { matcher: ["/", "/info", "/agents", "/ai"] };
