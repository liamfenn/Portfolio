// Vendor-documented crawler/fetcher tokens. This chooses a public representation, not an authentication boundary.
const AI_AGENT = /(?:^|[\s;(])(?:GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-User|Claude-SearchBot|Claude-Agent|PerplexityBot|Perplexity-User)(?=[/\s;)]|$)/i;
export const isAgentUserAgent = (userAgent: string) => AI_AGENT.test(userAgent);

export function prefersMarkdown(accept: string) {
  const quality = (type: string) => Math.max(0, ...accept.split(",").flatMap(part => {
    const [mime, ...parameters] = part.trim().toLowerCase().split(";");
    if (mime.trim() !== type) return [];
    const q = parameters.find(parameter => parameter.trim().startsWith("q="))?.trim().slice(2);
    const value = q === undefined ? 1 : Number(q);
    return Number.isFinite(value) && value >= 0 && value <= 1 ? [value] : [0];
  }));
  const markdown = quality("text/markdown");
  return markdown > 0 && markdown >= quality("text/html") && markdown >= quality("application/xhtml+xml");
}

export function agentDestination(pathname: string, userAgent: string, accept: string, clientNavigation = false) {
  if (clientNavigation || !["/", "/info", "/agents", "/ai"].includes(pathname)) return null;
  if (prefersMarkdown(accept)) return "/llms-full.txt";
  return pathname !== "/agents" && isAgentUserAgent(userAgent) ? "/agents" : null;
}
export const AGENT_LINK_HEADER = '</llms.txt>; rel="describedby"; type="text/markdown", </llms-full.txt>; rel="alternate"; type="text/markdown", </profile.json>; rel="alternate"; type="application/json"';
