"use client";

import { useEffect, useRef, useState } from "react";
import { AlbumArtwork } from "@/components/album-artwork";
import { currentGlyphPalette, DEFAULT_PALETTE } from "@/lib/palette-toy";
import { agentAvatarSource } from "@/lib/agent-avatar";
import { usePortfolioExperiments } from "@/components/portfolio-experiments";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion-preference";

export function PortfolioAvatar({ agent }: { agent: boolean }) {
  const { botColorMode } = usePortfolioExperiments();
  const reducedMotion = useReducedMotionPreference();
  const wasAgent = useRef(false);
  const [bot, setBot] = useState({ color: "", source: "" });
  useEffect(() => {
    const entering = agent && !wasAgent.current;
    wasAgent.current = agent;
    if (!agent) return;
    const frame = requestAnimationFrame(() => {
      const tokens = getComputedStyle(document.documentElement);
      setBot(previous => {
        const invertedBot = botColorMode === "inverted";
        const palette = invertedBot ? currentGlyphPalette() : DEFAULT_PALETTE.map(color => color.hex);
        const colors = palette.filter(color => color !== previous.color);
        const color = !entering && palette.includes(previous.color) ? previous.color : colors[Math.floor(Math.random() * colors.length)];
        const blinkColors = [...colors];
        for (let index = blinkColors.length - 1; index > 0; index--) {
          const other = Math.floor(Math.random() * (index + 1));
          [blinkColors[index], blinkColors[other]] = [blinkColors[other], blinkColors[index]];
        }
        return { color, source: agentAvatarSource(invertedBot ? tokens.getPropertyValue("--bg-secondary-fill").trim() : color, invertedBot ? color : tokens.getPropertyValue("--text-on-accent").trim(), tokens.getPropertyValue("--agent-bot-look-duration").trim(), tokens.getPropertyValue("--agent-bot-blink-duration").trim(), Boolean(reducedMotion), botColorMode !== "original" ? blinkColors : [], botColorMode === "background" ? "background" : "eyes") };
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [agent, reducedMotion, botColorMode]);
  return <span className="portfolio-avatar-artwork" data-agent-color={agent ? bot.color : undefined}>
    <AlbumArtwork src={agent && bot.source ? bot.source : "/images/redesign/avatar.webp"} priority unoptimized sizes="32px" />
  </span>;
}
