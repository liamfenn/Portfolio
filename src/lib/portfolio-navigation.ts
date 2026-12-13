export type PortfolioTab = "work" | "md";

export function tabForPath(pathname: string): PortfolioTab {
  return pathname === "/agents" || pathname === "/ai" ? "md" : "work";
}
