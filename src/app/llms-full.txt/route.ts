import { portfolioMarkdown } from "@/lib/agent-portfolio";
import { markdownResponse } from "@/lib/agent-response";

export function GET(request: Request) {
  return markdownResponse(portfolioMarkdown(new URL(request.url).origin, true), request, "liam-fennell.md");
}
