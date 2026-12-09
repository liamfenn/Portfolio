"use client";

import { createContext, useContext, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

export type BotColorMode = "original" | "inverted" | "background";

export type PageTransitionMode = "surface" | "slide";

type Experiments = {
  pageTransitionMode: PageTransitionMode;
  setPageTransitionMode: Dispatch<SetStateAction<PageTransitionMode>>;
  botColorMode: BotColorMode;
  setBotColorMode: Dispatch<SetStateAction<BotColorMode>>;
  compactTabSpacing: boolean;
  setCompactTabSpacing: Dispatch<SetStateAction<boolean>>;
  paletteLabOpen: boolean;
  setPaletteLabOpen: Dispatch<SetStateAction<boolean>>;
  skeletonPreviewEnabled: boolean;
  setSkeletonPreviewEnabled: Dispatch<SetStateAction<boolean>>;
  safariEdgeTestEnabled: boolean;
  setSafariEdgeTestEnabled: Dispatch<SetStateAction<boolean>>;
};
const ExperimentsContext = createContext<Experiments>({
  pageTransitionMode: "surface", setPageTransitionMode: () => {},
  botColorMode: "original", setBotColorMode: () => {},
  compactTabSpacing: false, setCompactTabSpacing: () => {},
  paletteLabOpen: false, setPaletteLabOpen: () => {},
  skeletonPreviewEnabled: false, setSkeletonPreviewEnabled: () => {},
  safariEdgeTestEnabled: false, setSafariEdgeTestEnabled: () => {},
});
export const usePortfolioExperiments = () => useContext(ExperimentsContext);

export function PortfolioExperiments({ children }: { children: ReactNode }) {
  const [pageTransitionMode, setPageTransitionMode] = useState<PageTransitionMode>("surface");
  const [botColorMode, setBotColorMode] = useState<BotColorMode>("original");
  const [compactTabSpacing, setCompactTabSpacing] = useState(false);
  const [paletteLabOpen, setPaletteLabOpen] = useState(false);
  const [skeletonPreviewEnabled, setSkeletonPreviewEnabled] = useState(false);
  const [safariEdgeTestEnabled, setSafariEdgeTestEnabled] = useState(false);
  return <ExperimentsContext.Provider value={{ pageTransitionMode, setPageTransitionMode, botColorMode, setBotColorMode, compactTabSpacing, setCompactTabSpacing, paletteLabOpen, setPaletteLabOpen, skeletonPreviewEnabled, setSkeletonPreviewEnabled, safariEdgeTestEnabled, setSafariEdgeTestEnabled }}>
    {children}
  </ExperimentsContext.Provider>;
}
