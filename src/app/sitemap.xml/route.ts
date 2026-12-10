export function GET(request: Request) {
  const origin = new URL(request.url).origin.replace(/&/g, "&amp;");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", "/info", "/agents"].map(path => `<url><loc>${origin}${path}</loc></url>`).join("")}</urlset>`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
