"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AgentHeading, AgentLink, AgentRow } from "@/components/agent-document-parts";
import { InspectableText } from "@/components/design-inspector";
import { SkeletonText } from "@/components/skeleton";
import { usePortfolioLiveData } from "@/components/portfolio-live-data";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion-preference";
import { formatAgo, formatDuration } from "@/components/homepage-identity";
import { trackPositionAt } from "@/lib/track-clock";
import { compactWeatherCondition } from "@/lib/weather-condition";
import { PORTFOLIO_PROFILE } from "@/lib/portfolio-profile";

const PROGRESS_CELLS = 16;
const localClock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: PORTFOLIO_PROFILE.timezone });
function QuoteRow({ children }: { children: ReactNode }) {
  return <AgentRow depth={1}><div className="agent-quoted-line"><span className="agent-md-mark" aria-hidden="true">&gt;</span><div>{children}</div></div></AgentRow>;
}

export function AgentFooter() {
  const { spotify: { data: track, cachedAt }, weather: { data: weather, isLoading: weatherLoading } } = usePortfolioLiveData();
  const pathname = usePathname();
  const reducedMotion = useReducedMotionPreference();
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (pathname !== "/agents") return;
    let timer = 0;
    const tick = () => {
      if (!document.hidden) setNow(Date.now());
      timer = window.setTimeout(tick, 1000 - Date.now() % 1000);
    };
    const frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [pathname]);

  const songUrl = track?.songUrl ?? "https://open.spotify.com";
  const position = track ? trackPositionAt(track, now) : null;
  const duration = track?.durationMs;
  const showProgress = Boolean(track?.isPlaying && position !== null && duration && duration > 0);
  const filled = showProgress ? Math.min(PROGRESS_CELLS, Math.max(0, Math.round(position! / duration! * PROGRESS_CELLS))) : 0;
  const localTime = now ? localClock.format(now) : null;
  const condition = weather ? compactWeatherCondition(weather.condition) : null;

  return <footer className="agent-footer" aria-label="Markdown footer">
    <AgentRow><span className="agent-md-mark" aria-hidden="true">---</span></AgentRow>
    <AgentRow blank />
    <section aria-label="Spotify listening status" className={track?.isPlaying ? "agent-listening is-playing" : "agent-listening"}>
      <AgentRow><div className="agent-footer-heading"><AgentHeading>{track ? track.isPlaying ? "Now playing" : "Last played" : "Listening"}</AgentHeading><span><AgentLink href={songUrl} external>Spotify ↗</AgentLink></span></div></AgentRow>
      <QuoteRow><SkeletonText loading={!track} label="Loading Spotify track"><AgentLink href={songUrl} external>{track?.title ?? "Open Spotify"}</AgentLink></SkeletonText></QuoteRow>
      <QuoteRow><SkeletonText loading={!track} label="Loading artist"><InspectableText>{track ? track.artist : "Track details on Spotify"}</InspectableText></SkeletonText></QuoteRow>
      <QuoteRow>{showProgress ? <div className="agent-track-progress" role="progressbar" aria-label="Track progress" aria-valuemin={0} aria-valuemax={duration} aria-valuenow={Math.floor(position!)} aria-valuetext={`${formatDuration(position!)} of ${formatDuration(duration!)}`} data-hover-glitch-skip>
        <span className="agent-track-meter" aria-hidden="true"><span className="agent-track-rest">[</span><span className="agent-track-filled"><InspectableText>{"━".repeat(filled)}</InspectableText></span><span className="agent-track-rest"><InspectableText>{"─".repeat(PROGRESS_CELLS - filled)}</InspectableText>]</span></span>
        <span className="agent-track-clock"><InspectableText>{formatDuration(position!)} / {formatDuration(duration!)}</InspectableText></span>
      </div> : <span className="agent-muted"><InspectableText>{track?.isPlaying ? "Playing on Spotify" : track ? formatAgo(track.playedAt ?? cachedAt, now) : "Listening history"}</InspectableText></span>}</QuoteRow>
    </section>
    <AgentRow blank />
    <AgentRow><AgentHeading>Colophon</AgentHeading></AgentRow>
    <AgentRow depth={1}><span className="agent-footer-office"><InspectableText>Office of Liam Fennell · © 2026</InspectableText></span></AgentRow>
    <AgentRow depth={1}><InspectableText>Atlanta, GA · </InspectableText><SkeletonText loading={!localTime} label="Loading local time"><time dateTime={now ? new Date(now).toISOString() : undefined}><InspectableText>{localTime ?? "Eastern time"}</InspectableText></time></SkeletonText><InspectableText> · </InspectableText><SkeletonText loading={weatherLoading && !weather} label="Loading weather"><span title={weather && condition !== weather.condition ? weather.condition : undefined}><InspectableText>{weather ? `${condition} at ${Math.round(weather.temperature)}°F` : "Weather unavailable"}</InspectableText></span></SkeletonText></AgentRow>
    <AgentRow depth={1}><span className="agent-lead"><InspectableText>Set in </InspectableText></span><InspectableText>ABC Otto, ABC Oracle and Geist Mono.</InspectableText></AgentRow>
    <AgentRow depth={1}><span className="agent-lead"><InspectableText>Built in </InspectableText></span><InspectableText>Next.js, React and TypeScript. Hosted on Vercel.</InspectableText></AgentRow>
    <AgentRow blank />
    <AgentRow><div className="agent-footer-end">
      <span className="agent-md-mark"><InspectableText>{"<!-- EOF -->"}</InspectableText></span>
      <span id="agent-glyph-globe-slot" className="agent-footer-globe" />
      <span className="agent-back-to-top"><span className="agent-md-mark" aria-hidden="true">[</span><a href="#portfolio-top" onClick={event => { event.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" }); }}><InspectableText>Back to top ↑</InspectableText></a><span className="agent-md-mark" aria-hidden="true">]</span></span>
    </div></AgentRow>
  </footer>;
}
