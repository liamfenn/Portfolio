import { portfolioMarkdown } from "@/lib/agent-portfolio";
import { markdownResponse } from "@/lib/agent-response";

export function GET(request: Request) {
  return markdownResponse(portfolioMarkdown(new URL(request.url).origin), request, "liam-fennell-index.md");
}
