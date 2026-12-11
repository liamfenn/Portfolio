"use client";

import { useEffect, useState } from "react";
import { useWeather } from "@/hooks/use-weather";
import { compactWeatherCondition } from "@/lib/weather-condition";
import { PaletteToy } from "@/components/palette-toy";
import { InspectableText } from "@/components/design-inspector";
import { SkeletonText } from "@/components/skeleton";
import { usePortfolioLiveData } from "@/components/portfolio-live-data";

function getNewYorkTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/New_York",
  });
}

export function PortfolioFooter() {
  const weather = useWeather();
  return <FooterContent weather={weather} />;
}

export function SharedPortfolioFooter({ placement = "work" }: { placement?: "work" | "info" }) {
  const { weather } = usePortfolioLiveData();
  return <FooterContent weather={weather} placement={placement} paletteController={false} />;
}

function FooterContent({ weather: { data, isLoading }, placement = "work", paletteController = true }: { weather: ReturnType<typeof useWeather>; placement?: "work" | "info"; paletteController?: boolean }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const initialFrame = window.requestAnimationFrame(() => setTime(getNewYorkTime()));
    const interval = window.setInterval(() => setTime(getNewYorkTime()), 30_000);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.clearInterval(interval);
    };
  }, []);

  const fullCondition = data?.condition ?? "Partly cloudy";
  const condition = compactWeatherCondition(fullCondition);
  const temperature = data ? Math.round(data.temperature) : 71;

  return (
    <footer className="portfolio-footer text-bodySans">
      <div className="portfolio-footer-row">
        <span className="footer-highlight"><InspectableText>© 2026</InspectableText></span>
        <span><InspectableText>Office of <span className="footer-office-name text-bodySerif">Liam Fennell</span></InspectableText></span>
      </div>
      <div className="portfolio-footer-row">
        <span className="footer-highlight"><InspectableText>Atlanta, GA</InspectableText></span>
        <span className="footer-weather text-bodySerif" title={condition !== fullCondition ? fullCondition : undefined}>
          <SkeletonText loading={!time} label="Loading local time"><InspectableText><span className={`footer-clock${time ? "" : " is-pending"}`}>{time ?? "12:00 PM"}</span></InspectableText></SkeletonText>
          <InspectableText>, </InspectableText>
          <SkeletonText loading={isLoading && !data} label="Loading weather"><InspectableText>{condition} at {temperature}°F</InspectableText></SkeletonText>
        </span>
      </div>
      {placement === "work" && paletteController && <PaletteToy />}
      <div id={placement === "info" ? "info-glyph-globe-slot" : "glyph-globe-slot"} className="glyph-globe-row" />
    </footer>
  );
}
