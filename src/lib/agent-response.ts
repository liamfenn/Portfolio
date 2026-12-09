import { AGENT_LINK_HEADER } from "./agent-discovery";

export function markdownResponse(body: string, request: Request, filename: string) {
  const download = new URL(request.url).searchParams.get("download") === "1";
  return new Response(body, { headers: {
    "Content-Type": "text/markdown; charset=utf-8",
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
    "Cache-Control": "public, max-age=0, must-revalidate",
    "X-Content-Type-Options": "nosniff",
    "Link": AGENT_LINK_HEADER,
  } });
}
