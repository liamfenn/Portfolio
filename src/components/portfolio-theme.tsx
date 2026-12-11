"use client";

import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

export type ThemePreference = "system" | "dark" | "light";
const ThemeContext = createContext<{ preference: ThemePreference; isDark: boolean; setPreference: (value: ThemePreference) => void }>({ preference: "system", isDark: false, setPreference: () => {} });
const query = "(prefers-color-scheme: dark)";
const subscribe = (callback: () => void) => {
  const media = matchMedia(query);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
export const usePortfolioTheme = () => useContext(ThemeContext);

export function PortfolioTheme({ children }: { children: ReactNode }) {
  const systemDark = useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const isDark = preference === "system" ? systemDark : preference === "dark";
  const setPreference = useCallback((value: ThemePreference) => {
    // CSS handles the initial system theme before hydration; only debug overrides add an attribute.
    if (value === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = value;
    setPreferenceState(value);
  }, []);
  useEffect(() => {
    const background = getComputedStyle(document.documentElement).getPropertyValue("--bg-fill").trim();
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach(meta => { meta.content = background; });
  }, [isDark]);
  return <ThemeContext.Provider value={{ preference, isDark, setPreference }}>{children}</ThemeContext.Provider>;
}
