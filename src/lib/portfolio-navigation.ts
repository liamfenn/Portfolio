export const PORTFOLIO_TABS = [
  { value: "work", label: "Work", href: "/" },
  { value: "info", label: "Info", href: "/info" },
  { value: "md", label: "Agents", href: "/agents" },
] as const;
export const AGENT_PAGE = { value: "md", label: "liam.md", href: "/agents" } as const;
export const PORTFOLIO_PAGES = PORTFOLIO_TABS;
export type PortfolioTab = typeof PORTFOLIO_PAGES[number]["value"];
export const tabForPath = (pathname: string): PortfolioTab => pathname === "/ai" ? "md" : PORTFOLIO_PAGES.find(tab => tab.href === pathname)?.value ?? "work";

/** Horizontal intent must be deliberate; vertical scrolling and short movements keep their native behavior. */
export function swipeTab(tab: PortfolioTab, deltaX: number, deltaY: number): PortfolioTab | null {
  if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.4) return null;
  const index = PORTFOLIO_TABS.findIndex(item => item.value === tab);
  return PORTFOLIO_TABS[index + (deltaX < 0 ? 1 : -1)]?.value ?? null;
}
