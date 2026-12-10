export function GET(request: Request) {
  const origin = new URL(request.url).origin;
  return new Response(`# Agent reading view: ${origin}/agents\n# Markdown index: ${origin}/llms.txt\n# Complete portfolio: ${origin}/llms-full.txt\n# Structured data: ${origin}/profile.json\n\nUser-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
