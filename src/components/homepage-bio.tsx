"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { InspectableText } from "@/components/design-inspector";
import { PORTFOLIO_INTRO_PARTS, PORTFOLIO_PROFILE, PORTFOLIO_REFERENCE_PARTS, portfolioBioParts, type PortfolioBioPart } from "@/lib/portfolio-profile";

export function InlineBioExpansion({ word, children }: { word: string; children?: string }) {
  const [expanded, setExpanded] = useState(false);
  const [visibleWords, setVisibleWords] = useState(0);
  const reducedMotion = useReducedMotion();
  const id = useId();
  const words = children?.split(/\s+/).filter(Boolean) ?? [];
  const wordCount = words.length;

  useEffect(() => {
    if (reducedMotion || !wordCount || visibleWords === (expanded ? wordCount : 0)) return;
    const timer = window.setTimeout(() => {
      setVisibleWords(count => Math.max(0, Math.min(wordCount, count + (expanded ? 1 : -1))));
    }, 35);
    return () => window.clearTimeout(timer);
  }, [expanded, reducedMotion, wordCount, visibleWords]);

  if (!children) return <>{word}</>;
  const visibleCount = reducedMotion ? (expanded ? wordCount : 0) : visibleWords;
  return <>
    <button type="button" className="bio-expand-word" aria-expanded={expanded} aria-controls={id}
      onClick={() => setExpanded(value => !value)}>{word}</button>
    <span id={id}>
      {words.slice(0, visibleCount).map((word, index) => <motion.span className="bio-expanded-word" key={`${index}-${word}`}
        initial={{ opacity: 0, filter: "blur(3px)" }} animate={{ opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: reducedMotion ? 0 : 0.16 }}> {word}</motion.span>)}
    </span>
  </>;
}

function BioLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("https:");
  return <a className="text-primary" href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
    {children}
  </a>;
}

function bioText(parts: PortfolioBioPart[]) {
  return parts.map((part, index) => part.href ? <BioLink key={index} href={part.href}>{part.text}</BioLink> : part.text);
}

export function HomepageBio() {
  // One text block: blank lines separate the parts, so every gap is exactly one line of body leading.
  return <div className="portfolio-bio text-bodySerif">
    <p><InspectableText>
      {bioText(portfolioBioParts())}<br /><br />
      {bioText(PORTFOLIO_INTRO_PARTS)}<br /><br />
      {bioText(PORTFOLIO_REFERENCE_PARTS)}<br /><br />
      Questions? <BioLink href={`mailto:${PORTFOLIO_PROFILE.email}`}>Get in touch</BioLink>
    </InspectableText></p>
  </div>;
}
