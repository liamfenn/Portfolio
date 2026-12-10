"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { InspectableText } from "@/components/design-inspector";
import { PORTFOLIO_PROFILE } from "@/lib/portfolio-profile";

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

function BioRoleParagraph() {
  return <p><InspectableText>
      I&apos;m a Staff Product Designer at <BioLink href="https://shopify.com">Shopify</BioLink> working somewhere between pixels and code on <BioLink href="https://shop.com/">Shop</BioLink>. Previously, I spent time at <BioLink href="https://s.engineering">OpenPurpose</BioLink> where I designed interfaces for <BioLink href="https://bird.com/">Bird</BioLink>, <BioLink href="https://plasticity.xyz/">Plasticity</BioLink>, and others.
    </InspectableText></p>;
}

export function HomepageBio() {
  return <div className="portfolio-bio text-bodySerif">
    <BioRoleParagraph />
    <p><InspectableText>
      I also run <BioLink href="https://milktooth.studio">Milk Tooth</BioLink>, a small creative practice and idea incubator. At this time, we’re not open for new business.
    </InspectableText></p>
  </div>;
}

export function PortfolioInfoBio() {
  return <div className="portfolio-bio text-bodySerif">
    <p><InspectableText>I’m a Staff Product Designer at <BioLink href={PORTFOLIO_PROFILE.employerUrl}>Shopify</BioLink>, working somewhere between pixels and code on <BioLink href={PORTFOLIO_PROFILE.productUrl}>Shop</BioLink>.</InspectableText></p>
    <p><InspectableText>Previously, I designed interfaces for <BioLink href={PORTFOLIO_PROFILE.previous.projects[0].url}>Bird</BioLink>, <BioLink href={PORTFOLIO_PROFILE.previous.projects[1].url}>Plasticity</BioLink>, and others at <BioLink href={PORTFOLIO_PROFILE.previous.url}>OpenPurpose</BioLink>.</InspectableText></p>
    {PORTFOLIO_PROFILE.approach.map(paragraph => <p key={paragraph}><InspectableText>{paragraph}</InspectableText></p>)}
    <p><InspectableText>{PORTFOLIO_PROFILE.references}</InspectableText></p>
  </div>;
}
