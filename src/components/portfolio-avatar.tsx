"use client";

import { useEffect, useRef, useState } from "react";
import { AlbumArtwork } from "@/components/album-artwork";
import { usePortfolioTheme } from "@/components/portfolio-theme";
import { withColorAlpha } from "@/lib/palette-toy";
import { currentGlyphPalette, DEFAULT_PALETTE } from "@/lib/palette-toy";
import { agentAvatarSource } from "@/lib/agent-avatar";
import { usePortfolioExperiments } from "@/components/portfolio-experiments";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion-preference";

export function PortfolioAvatar({ agent, active = agent }: { agent: boolean; active?: boolean }) {
  const { isDark, preference } = usePortfolioTheme();
  const { botColorMode } = usePortfolioExperiments();
  const reducedMotion = useReducedMotionPreference();
  const wasAgent = useRef(false);
  const [hovered, setHovered] = useState(false);
  const hot = hovered && !active;
  // In dark mode the selected bot sits on a low-opacity wash of its own eye color instead of the gray fill.
  const tinted = agent && active && isDark && botColorMode === "inverted";
  const [bot, setBot] = useState({ color: "", source: "" });
  useEffect(() => {
    const entering = active && !wasAgent.current;
    wasAgent.current = active;
    if (!agent) return;
    const frame = requestAnimationFrame(() => {
      const tokens = getComputedStyle(document.documentElement);
      setBot(previous => {
        const invertedBot = botColorMode === "inverted";
        const palette = invertedBot ? currentGlyphPalette(true) : DEFAULT_PALETTE.map(color => color.hex);
        const colors = palette.filter(color => color !== previous.color);
        const color = !entering && palette.includes(previous.color) ? previous.color : colors[Math.floor(Math.random() * colors.length)];
        const blinkColors = [...colors];
        for (let index = blinkColors.length - 1; index > 0; index--) {
          const other = Math.floor(Math.random() * (index + 1));
          [blinkColors[index], blinkColors[other]] = [blinkColors[other], blinkColors[index]];
        }
        const ink = (color: string) => withColorAlpha(color, parseFloat(tokens.getPropertyValue("--palette-ink-opacity")));
        return { color, source: agentAvatarSource(invertedBot || hot ? "none" : ink(color), invertedBot || hot ? ink(color) : tokens.getPropertyValue("--text-on-accent").trim(), tokens.getPropertyValue("--agent-bot-look-duration").trim(), tokens.getPropertyValue("--agent-bot-blink-duration").trim(), Boolean(reducedMotion), botColorMode !== "original" || hot ? blinkColors.map(ink) : [], botColorMode === "background" ? "background" : "eyes", { hot, selected: tinted, tintOpacity: tokens.getPropertyValue("--agent-bot-selected-opacity").trim(), hoverStep: tokens.getPropertyValue("--agent-bot-hover-step").trim() }) };
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [agent, active, reducedMotion, botColorMode, isDark, hot, tinted]);
  return <span onPointerEnter={event => { if (agent && !active && event.pointerType === "mouse" && matchMedia("(hover: hover)").matches) setHovered(true); }} onPointerLeave={() => setHovered(false)}
    className="portfolio-avatar-artwork" data-bot-hot={agent && hot || undefined} data-bot-tint={tinted || undefined} data-agent={agent || undefined} data-bot-mode={agent ? botColorMode : undefined} data-agent-color={agent ? bot.color : undefined}>
    <AlbumArtwork src={agent ? bot.source || agentAvatarSource("none", DEFAULT_PALETTE[0].hex, "0s", "0s", true) : "/images/redesign/avatar.webp"} darkSrc={agent ? undefined : "/images/redesign/avatar-dark.webp"}
      darkMedia={preference === "system" ? "(prefers-color-scheme: dark)" : preference === "dark" ? "all" : "not all"} animateChanges={!agent} priority unoptimized sizes="32px" />
  </span>;
}
