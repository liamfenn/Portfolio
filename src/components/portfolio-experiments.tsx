"use client";

import { createContext, useContext, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

export type PageTransitionMode = "surface" | "slide";

type Experiments = {
  pageTransitionMode: PageTransitionMode;
  setPageTransitionMode: Dispatch<SetStateAction<PageTransitionMode>>;
  markdownTabMono: boolean;
  setMarkdownTabMono: Dispatch<SetStateAction<boolean>>;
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
  markdownTabMono: false, setMarkdownTabMono: () => {},
  compactTabSpacing: false, setCompactTabSpacing: () => {},
  paletteLabOpen: false, setPaletteLabOpen: () => {},
  skeletonPreviewEnabled: false, setSkeletonPreviewEnabled: () => {},
  safariEdgeTestEnabled: false, setSafariEdgeTestEnabled: () => {},
});
export const usePortfolioExperiments = () => useContext(ExperimentsContext);

export function PortfolioExperiments({ children }: { children: ReactNode }) {
  const [pageTransitionMode, setPageTransitionMode] = useState<PageTransitionMode>("surface");
  const [markdownTabMono, setMarkdownTabMono] = useState(false);
  const [compactTabSpacing, setCompactTabSpacing] = useState(false);
  const [paletteLabOpen, setPaletteLabOpen] = useState(false);
  const [skeletonPreviewEnabled, setSkeletonPreviewEnabled] = useState(false);
  const [safariEdgeTestEnabled, setSafariEdgeTestEnabled] = useState(false);
  return <ExperimentsContext.Provider value={{ pageTransitionMode, setPageTransitionMode, markdownTabMono, setMarkdownTabMono, compactTabSpacing, setCompactTabSpacing, paletteLabOpen, setPaletteLabOpen, skeletonPreviewEnabled, setSkeletonPreviewEnabled, safariEdgeTestEnabled, setSafariEdgeTestEnabled }}>
    {children}
  </ExperimentsContext.Provider>;
}
