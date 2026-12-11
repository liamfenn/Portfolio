"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { formatAgo, TrackText, widestDigits } from "@/components/homepage-identity";
import { AlbumArtwork } from "@/components/album-artwork";
import { InspectableText } from "@/components/design-inspector";
import { SkeletonText } from "@/components/skeleton";
import { useSpotify } from "@/hooks/use-spotify";
import { trackClockParts, trackPositionAt } from "@/lib/track-clock";
import { usePortfolioLiveData } from "@/components/portfolio-live-data";

/** The colon stays in the layout so minutes and seconds keep its gap without showing it. */
function TrackClock({ minutes, seconds }: ReturnType<typeof trackClockParts>) {
  return minutes ? <>{minutes}<span className="player-clock-gap">:</span>{seconds}</> : seconds;
}

export function PortfolioPlayer() {
  const spotify = useSpotify();
  return <PlayerContent spotify={spotify} />;
}

export function SharedPortfolioPlayer({ collection = false }: { collection?: boolean }) {
  const { spotify } = usePortfolioLiveData();
  return <PlayerContent spotify={spotify} collection={collection} />;
}

function PlayerContent({ spotify: { data, cachedAt }, collection = false }: { spotify: ReturnType<typeof useSpotify>; collection?: boolean }) {
  const [now, setNow] = useState(0);
  const reducedMotion = useReducedMotion();
  const trackLine = useRef<HTMLSpanElement>(null);
  const trackContent = useRef<HTMLSpanElement>(null);
  const [overflow, setOverflow] = useState(0);
  const title = data?.title ?? null, artist = data?.artist ?? null;
  const [change, setChange] = useState({ title, artist, titleChanged: false, artistChanged: false });
  if (change.title !== title || change.artist !== artist) {
    setChange({ title, artist, titleChanged: change.title !== null && change.title !== title, artistChanged: change.artist !== null && change.artist !== artist });
  }
  useEffect(() => {
    const line = trackLine.current, content = trackContent.current;
    if (!line || !content) return;
    let cancelled = false;
    const measure = () => { if (!cancelled) setOverflow(Math.max(0, Math.ceil(content.scrollWidth - line.clientWidth))); };
    const observer = new ResizeObserver(measure);
    observer.observe(line); observer.observe(content);
    document.fonts.ready.then(measure); measure();
    return () => { cancelled = true; observer.disconnect(); };
  }, [title, artist]);

  useEffect(() => {
    let timer = 0;
    const tick = () => { setNow(Date.now()); timer = window.setTimeout(tick, 1000 - Date.now() % 1000); };
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  const position = data ? trackPositionAt(data, now) : null;
  const clock = data?.isPlaying && position !== null ? trackClockParts(position) : null;
  const label = data?.isPlaying ? "Now" : formatAgo(data?.playedAt ?? cachedAt, now);

  return <a className={`portfolio-player hover-surface${data?.isPlaying ? " is-playing" : ""}${collection ? " is-collection" : ""}`} href={data?.songUrl ?? "https://open.spotify.com"}
    target="_blank" rel="noreferrer" aria-label={data ? `${data.isPlaying ? "Listening now" : "Last listened to"}: ${data.title} by ${data.artist} on Spotify` : "Open Spotify"}>
    <AlbumArtwork src={data?.albumImageUrl} />
    {/* The flash lands on whichever part has no color of its own. The key drops any flash still on the old part when playback changes. */}
    {!collection && <span key={data?.isPlaying ? "playing" : "idle"} className="player-brand" data-hover-glitch-mark={data?.isPlaying ? "" : undefined}><span className="player-logo" data-hover-glitch-mark={data?.isPlaying ? undefined : ""} /></span>}
    <span className="player-track text-bodySans">
      <span ref={trackLine} className={`player-track-copy${overflow > 1 ? " is-overflowing" : ""}`} style={{ "--identity-song-marquee-offset": `-${overflow}px` } as CSSProperties}>
        <span ref={trackContent} className="player-track-marquee" key={`${title}-${artist}`}>
          <SkeletonText loading={!data} label="Loading track">{data ? <TrackText text={data.title} scramble={change.titleChanged && !reducedMotion} /> : <InspectableText>Loading track…</InspectableText>}</SkeletonText>
          {data && <span className="player-secondary"><TrackText text={data.artist} scramble={change.artistChanged && !reducedMotion} /></span>}
        </span>
        <span className="player-track-fade player-track-fade-left" aria-hidden="true" /><span className="player-track-fade player-track-fade-right" aria-hidden="true" />
      </span>
      {data && <span className={`player-track-time ${collection ? "text-bodySans" : "text-captionSans"}${data.isPlaying ? " is-playing" : ""}`} data-hover-glitch-skip>
        <span className="player-track-time-reserve" aria-hidden="true">{clock ? <TrackClock minutes={clock.minutes && widestDigits(clock.minutes)} seconds={widestDigits(clock.seconds)} /> : widestDigits(label)}</span>
        <span><InspectableText>{clock ? <TrackClock {...clock} /> : label}</InspectableText></span>
      </span>}
    </span>
  </a>;
}
