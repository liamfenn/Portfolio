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
  fullWidthContent: boolean;
  setFullWidthContent: Dispatch<SetStateAction<boolean>>;
  agentsMatchLayout: boolean;
  setAgentsMatchLayout: Dispatch<SetStateAction<boolean>>;
  pageHairlines: boolean;
  setPageHairlines: Dispatch<SetStateAction<boolean>>;
  infoListeningLayout: boolean;
  setInfoListeningLayout: Dispatch<SetStateAction<boolean>>;
  paletteLabOpen: boolean;
  setPaletteLabOpen: Dispatch<SetStateAction<boolean>>;
  skeletonPreviewEnabled: boolean;
  setSkeletonPreviewEnabled: Dispatch<SetStateAction<boolean>>;
  safariEdgeTestEnabled: boolean;
  setSafariEdgeTestEnabled: Dispatch<SetStateAction<boolean>>;
};
const ExperimentsContext = createContext<Experiments>({
  pageTransitionMode: "surface", setPageTransitionMode: () => {},
  botColorMode: "inverted", setBotColorMode: () => {},
  compactTabSpacing: true, setCompactTabSpacing: () => {},
  fullWidthContent: false, setFullWidthContent: () => {},
  agentsMatchLayout: false, setAgentsMatchLayout: () => {},
  pageHairlines: false, setPageHairlines: () => {},
  infoListeningLayout: false, setInfoListeningLayout: () => {},
  paletteLabOpen: false, setPaletteLabOpen: () => {},
  skeletonPreviewEnabled: false, setSkeletonPreviewEnabled: () => {},
  safariEdgeTestEnabled: false, setSafariEdgeTestEnabled: () => {},
});
export const usePortfolioExperiments = () => useContext(ExperimentsContext);

export function PortfolioExperiments({ children }: { children: ReactNode }) {
  const [pageTransitionMode, setPageTransitionMode] = useState<PageTransitionMode>("surface");
  const [botColorMode, setBotColorMode] = useState<BotColorMode>("inverted");
  const [compactTabSpacing, setCompactTabSpacing] = useState(true);
  const [fullWidthContent, setFullWidthContent] = useState(false);
  const [agentsMatchLayout, setAgentsMatchLayout] = useState(false);
  const [pageHairlines, setPageHairlines] = useState(false);
  const [infoListeningLayout, setInfoListeningLayout] = useState(false);
  const [paletteLabOpen, setPaletteLabOpen] = useState(false);
  const [skeletonPreviewEnabled, setSkeletonPreviewEnabled] = useState(false);
  const [safariEdgeTestEnabled, setSafariEdgeTestEnabled] = useState(false);
  return <ExperimentsContext.Provider value={{ pageTransitionMode, setPageTransitionMode, botColorMode, setBotColorMode, compactTabSpacing, setCompactTabSpacing, fullWidthContent, setFullWidthContent, agentsMatchLayout, setAgentsMatchLayout, pageHairlines, setPageHairlines, infoListeningLayout, setInfoListeningLayout, paletteLabOpen, setPaletteLabOpen, skeletonPreviewEnabled, setSkeletonPreviewEnabled, safariEdgeTestEnabled, setSafariEdgeTestEnabled }}>
    {children}
  </ExperimentsContext.Provider>;
}
