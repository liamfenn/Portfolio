export const PORTFOLIO_TABS = [
  { value: "work", label: "Work", href: "/" },
  { value: "info", label: "Info", href: "/info" },
  { value: "md", label: ".md", href: "/ai" },
] as const;
export type PortfolioTab = typeof PORTFOLIO_TABS[number]["value"];
export const tabForPath = (pathname: string): PortfolioTab => PORTFOLIO_TABS.find(tab => tab.href === pathname)?.value ?? "work";
