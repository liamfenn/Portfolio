"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AlbumArtwork } from "@/components/album-artwork";
import { DEFAULT_PALETTE } from "@/lib/palette-toy";
import { agentAvatarSource } from "@/lib/agent-avatar";

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(callback: () => void) {
  const query = matchMedia(reducedQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const motionSnapshot = () => matchMedia(reducedQuery).matches;
const serverMotionSnapshot = () => false;

export function PortfolioAvatar({ agent }: { agent: boolean }) {
  const reducedMotion = useSyncExternalStore(subscribeMotion, motionSnapshot, serverMotionSnapshot);
  const wasAgent = useRef(false);
  const [bot, setBot] = useState({ color: "", source: "" });
  useEffect(() => {
    const entering = agent && !wasAgent.current;
    wasAgent.current = agent;
    if (!agent) return;
    const frame = requestAnimationFrame(() => {
      const tokens = getComputedStyle(document.documentElement);
      setBot(previous => {
        const colors = DEFAULT_PALETTE.filter(color => color.hex !== previous.color);
        const color = !entering && previous.color ? previous.color : colors[Math.floor(Math.random() * colors.length)].hex;
        return { color, source: agentAvatarSource(color, tokens.getPropertyValue("--text-primary").trim(), tokens.getPropertyValue("--text-on-accent").trim(), tokens.getPropertyValue("--agent-bot-look-duration").trim(), tokens.getPropertyValue("--agent-bot-blink-duration").trim(), Boolean(reducedMotion)) };
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [agent, reducedMotion]);
  return <span className="portfolio-avatar-artwork" data-agent-color={agent ? bot.color : undefined}>
    <AlbumArtwork src={agent && bot.source ? bot.source : "/images/redesign/avatar.webp"} priority unoptimized sizes="32px" />
  </span>;
}
