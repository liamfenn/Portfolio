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
  fullWidthBar: boolean;
  setFullWidthBar: Dispatch<SetStateAction<boolean>>;
  pageHairlines: boolean;
  setPageHairlines: Dispatch<SetStateAction<boolean>>;
  stripedCollections: boolean;
  setStripedCollections: Dispatch<SetStateAction<boolean>>;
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
  fullWidthBar: false, setFullWidthBar: () => {},
  pageHairlines: true, setPageHairlines: () => {},
  stripedCollections: false, setStripedCollections: () => {},
  paletteLabOpen: false, setPaletteLabOpen: () => {},
  skeletonPreviewEnabled: false, setSkeletonPreviewEnabled: () => {},
  safariEdgeTestEnabled: false, setSafariEdgeTestEnabled: () => {},
});
export const usePortfolioExperiments = () => useContext(ExperimentsContext);

export function PortfolioExperiments({ children }: { children: ReactNode }) {
  const [pageTransitionMode, setPageTransitionMode] = useState<PageTransitionMode>("surface");
  const [botColorMode, setBotColorMode] = useState<BotColorMode>("inverted");
  const [fullWidthBar, setFullWidthBar] = useState(false);
  const [pageHairlines, setPageHairlines] = useState(true);
  const [stripedCollections, setStripedCollections] = useState(false);
  const [paletteLabOpen, setPaletteLabOpen] = useState(false);
  const [skeletonPreviewEnabled, setSkeletonPreviewEnabled] = useState(false);
  const [safariEdgeTestEnabled, setSafariEdgeTestEnabled] = useState(false);
  return <ExperimentsContext.Provider value={{ pageTransitionMode, setPageTransitionMode, botColorMode, setBotColorMode, fullWidthBar, setFullWidthBar, pageHairlines, setPageHairlines, stripedCollections, setStripedCollections, paletteLabOpen, setPaletteLabOpen, skeletonPreviewEnabled, setSkeletonPreviewEnabled, safariEdgeTestEnabled, setSafariEdgeTestEnabled }}>
    {children}
  </ExperimentsContext.Provider>;
}
