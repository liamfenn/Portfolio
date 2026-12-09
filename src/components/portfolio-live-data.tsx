"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useSpotify } from "@/hooks/use-spotify";
import { useWeather } from "@/hooks/use-weather";

type LiveData = { spotify: ReturnType<typeof useSpotify>; weather: ReturnType<typeof useWeather> };
const LiveDataContext = createContext<LiveData | null>(null);

/** Retained Work and Markdown panels share one set of network subscriptions. */
export function PortfolioLiveData({ children }: { children: ReactNode }) {
  const spotify = useSpotify();
  const weather = useWeather();
  return <LiveDataContext.Provider value={{ spotify, weather }}>{children}</LiveDataContext.Provider>;
}

export function usePortfolioLiveData() {
  const data = useContext(LiveDataContext);
  if (!data) throw new Error("Portfolio live data needs its provider");
  return data;
}
