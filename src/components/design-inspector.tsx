"use client";

import { Children, createContext, isValidElement, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useColorScramble } from "@/hooks/use-color-scramble";
import {
  colorToHex, formatPixels, formatTextMetrics, gapBoxes, isLabelMode, nextInspectionMode,
  resolveInspectorFlag, spacingKinds,
} from "@/lib/design-inspector";
import type { Box, InspectionKey, InspectionMode, SpacingKind } from "@/lib/design-inspector";
import { PortfolioExperiments, usePortfolioExperiments } from "@/components/portfolio-experiments";
import { usePortfolioTheme } from "@/components/portfolio-theme";
import { FILTER_SCRAMBLE } from "@/lib/text-scramble";

type Inspection = { enabled: boolean; mode: InspectionMode; previousMode: InspectionMode; revision: number };
const InspectionContext = createContext<Inspection>({ enabled: false, mode: "content", previousMode: "content", revision: 0 });
const MODE_LABELS: Record<InspectionMode, string> = {
  content: "Content", "type-token": "Text styles", "type-metrics": "Size / line height",
  "color-token": "Color tokens", "color-hex": "Color values",
  "padding-y": "Vertical padding", "padding-x": "Horizontal padding",
  "margin-y": "Vertical margins", "margin-x": "Horizontal margins",
  "gap-y": "Vertical gaps", "gap-x": "Horizontal gaps",
  "spacing-y": "All vertical spacing", "spacing-x": "All horizontal spacing",
};
const INSPECTION_KEYS = new Set<string>(["t", "o", "p", "m", "g", "s", "Escape"]);

const INSPECTOR_STORAGE_KEY = "portfolio-design-inspector";
let inspectorEnabled: boolean | undefined;

/** Read once per page load: the URL flag wins and is remembered for later visits in this browser. */
function readInspectorEnabled() {
  if (inspectorEnabled !== undefined) return inspectorEnabled;
  let stored: string | null = null;
  try { stored = window.localStorage.getItem(INSPECTOR_STORAGE_KEY); } catch {}
  const flag = resolveInspectorFlag({
    vercelEnv: process.env.NEXT_PUBLIC_VERCEL_ENV,
    param: new URLSearchParams(window.location.search).get("inspect"),
    stored,
  });
  if (flag.remember) {
    try { window.localStorage.setItem(INSPECTOR_STORAGE_KEY, flag.remember); } catch {}
  }
  inspectorEnabled = flag.enabled;
  return inspectorEnabled;
}
const subscribeToNothing = () => () => {};

export function DesignInspector({ children }: { children: ReactNode }) {
  // Server render and hydration always start disabled, so production markup never includes the inspector.
  const enabled = useSyncExternalStore(subscribeToNothing, readInspectorEnabled, () => false);
  return <PortfolioExperiments>{enabled ? <EnabledDesignInspector>{children}</EnabledDesignInspector> : children}</PortfolioExperiments>;
}

function EnabledDesignInspector({ children }: { children: ReactNode }) {
  const { preference, setPreference } = usePortfolioTheme();
  const { paletteLabOpen, setPaletteLabOpen, skeletonPreviewEnabled, setSkeletonPreviewEnabled, pageTransitionMode, setPageTransitionMode, botColorMode, setBotColorMode, compactTabSpacing, setCompactTabSpacing, fullWidthContent, setFullWidthContent, agentsMatchLayout, setAgentsMatchLayout, pageHairlines, setPageHairlines, infoListeningLayout, setInfoListeningLayout } = usePortfolioExperiments();
  const pathname = usePathname();
  const [inspection, setInspection] = useState<Inspection>({ enabled: true, mode: "content", previousMode: "content", revision: 0 });
  // "auto" shows the panel while a mode is active; H (or the avatar on phones) pins it shown or hidden across modes.
  const [panel, setPanel] = useState<"auto" | "shown" | "hidden">("auto");
  // F swaps every serif text style for its sans counterpart, independent of the inspection mode.
  const [isAllSans, setIsAllSans] = useState(false);
  const [isSmallerText, setIsSmallerText] = useState(false);
  const [hasExtraBottomSpace, setHasExtraBottomSpace] = useState(false);
  const toggleAllSans = useCallback(() => setIsAllSans(value => !value), []);
  const isPanelVisible = panel === "shown" || (panel === "auto" && inspection.mode !== "content");
  const togglePanel = useCallback(() => setPanel(isPanelVisible ? "hidden" : "shown"), [isPanelVisible]);
  const togglePanelRef = useRef(togglePanel);
  const cycle = useCallback((key: InspectionKey) => {
    setInspection(current => {
      const mode = nextInspectionMode(current.mode, key);
      return mode === current.mode ? current : { ...current, mode, previousMode: current.mode, revision: current.revision + 1 };
    });
  }, []);

  useEffect(() => { togglePanelRef.current = togglePanel; }, [togglePanel]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof Element && event.target.closest(".project-focus-root")) return;
      if (event.defaultPrevented || event.repeat || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]')) return;
      const key = event.key === "Escape" ? "Escape" : event.key.toLowerCase();
      if (key === "h") {
        event.preventDefault();
        togglePanelRef.current();
        return;
      }
      if (key === "f") {
        event.preventDefault();
        toggleAllSans();
        return;
      }
      if (!INSPECTION_KEYS.has(key)) return;
      if (key !== "Escape") event.preventDefault();
      cycle(key as InspectionKey);
    };
    // Capture runs before document listeners such as Agentation's, which marks P (pause) handled in local dev.
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [cycle, toggleAllSans]);

  useEffect(() => {
    const root = document.documentElement;
    if (isAllSans) root.dataset.typePreview = "sans";
    else delete root.dataset.typePreview;
    return () => { delete root.dataset.typePreview; };
  }, [isAllSans]);

  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-text-size-preview", isSmallerText);
    return () => root.removeAttribute("data-text-size-preview");
  }, [isSmallerText]);

  useEffect(() => {
    const root = document.documentElement;
    if (hasExtraBottomSpace) root.dataset.bottomSpacePreview = "expanded";
    else delete root.dataset.bottomSpacePreview;
    return () => { delete root.dataset.bottomSpacePreview; };
  }, [hasExtraBottomSpace]);

  // The avatar opens the same test menu on desktop and mobile while inspection is enabled.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest("[data-inspector-toggle]")) return;
      event.preventDefault();
      togglePanelRef.current();
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.inspectorMode = inspection.mode;
    if (isLabelMode(inspection.mode)) root.dataset.inspectorLabels = "";
    return () => { delete root.dataset.inspectorMode; delete root.dataset.inspectorLabels; };
  }, [inspection.mode]);

  return <InspectionContext.Provider value={inspection}>
    {children}
    {inspection.mode !== "content" && !isLabelMode(inspection.mode) && <SpacingOverlay mode={inspection.mode} />}
    {isPanelVisible && <aside className="design-inspector text-captionSans" aria-label="Design inspector">
      <span className="design-inspector-mode" role="status">{MODE_LABELS[inspection.mode]}</span>
      <div className="design-inspector-controls">
        <button type="button" aria-label="Cycle text inspection" aria-pressed={inspection.mode.startsWith("type-")} onClick={() => cycle("t")}><kbd>T</kbd> Text</button>
        <button type="button" aria-label="Cycle color inspection" aria-pressed={inspection.mode.startsWith("color-")} onClick={() => cycle("o")}><kbd>O</kbd> Color</button>
        <button type="button" aria-label="Cycle padding inspection" aria-pressed={inspection.mode.startsWith("padding-")} onClick={() => cycle("p")}><kbd>P</kbd> Padding</button>
        <button type="button" aria-label="Cycle margin inspection" aria-pressed={inspection.mode.startsWith("margin-")} onClick={() => cycle("m")}><kbd>M</kbd> Margin</button>
        <button type="button" aria-label="Cycle gap inspection" aria-pressed={inspection.mode.startsWith("gap-")} onClick={() => cycle("g")}><kbd>G</kbd> Gap</button>
        <button type="button" aria-label="Cycle all spacing inspection" aria-pressed={inspection.mode.startsWith("spacing-")} onClick={() => cycle("s")}><kbd>S</kbd> All</button>
        <button type="button" aria-label="Preview every text style in sans" aria-pressed={isAllSans} onClick={toggleAllSans}><kbd>F</kbd> All sans</button>
        <button type="button" aria-label="Reduce text size by 1 point" aria-pressed={isSmallerText} onClick={() => setIsSmallerText(value => !value)}><InspectableText>Text −1 pt</InspectableText></button>
        <button type="button" className="design-inspector-desktop-control" aria-label="Preview extra bottom space on desktop" aria-pressed={hasExtraBottomSpace} onClick={() => setHasExtraBottomSpace(value => !value)}><InspectableText>Extra bottom space</InspectableText></button>
        <button type="button" aria-label="Toggle page transition mode" data-page-transition={pageTransitionMode} onClick={() => setPageTransitionMode(value => value === "surface" ? "slide" : "surface")}><InspectableText>Page transition: {pageTransitionMode === "surface" ? "Shrink / fade / blur" : "Slide"}</InspectableText></button>
        <button type="button" aria-label="Cycle color theme" data-theme-preference={preference} onClick={() => setPreference(preference === "system" ? "dark" : preference === "dark" ? "light" : "system")}><InspectableText>Theme: {preference === "system" ? "System" : preference === "dark" ? "Dark" : "Light"}</InspectableText></button>
        <button type="button" aria-label="Cycle bot colors" data-bot-colors={botColorMode} onClick={() => setBotColorMode(value => value === "original" ? "inverted" : value === "inverted" ? "background" : "original")}><InspectableText>Bot colors: {botColorMode === "original" ? "Original" : botColorMode === "inverted" ? "Inverted" : "Changing background"}</InspectableText></button>
        <button type="button" aria-label="Use consistent 4px tab spacing" aria-pressed={compactTabSpacing} onClick={() => setCompactTabSpacing(value => !value)}><InspectableText>Tab spacing: {compactTabSpacing ? "4px" : "Current"}</InspectableText></button>
        <button type="button" className="design-inspector-desktop-control" aria-label="Use full-width page content" aria-pressed={fullWidthContent} onClick={() => setFullWidthContent(value => !value)}><InspectableText>Content width: {fullWidthContent ? "Full" : "Header"}</InspectableText></button>
        <button type="button" className="design-inspector-desktop-control" aria-label="Match Agents width to other pages" aria-pressed={agentsMatchLayout} onClick={() => setAgentsMatchLayout(value => !value)}><InspectableText>Agents width: {agentsMatchLayout ? "Match" : "Original"}</InspectableText></button>
        <button type="button" className="design-inspector-desktop-control" aria-label="Show hairlines on all pages" aria-pressed={pageHairlines} onClick={() => setPageHairlines(value => !value)}><InspectableText>Hairlines: {pageHairlines ? "All pages" : "Info / Agents"}</InspectableText></button>
        {pathname === "/info" && <button type="button" aria-label="Use compact listening layout on Info" aria-pressed={infoListeningLayout} onClick={() => setInfoListeningLayout(value => !value)}><InspectableText>Info listening: {infoListeningLayout ? "Compact" : "Original"}</InspectableText></button>}
        <button type="button" aria-label="Preview skeleton loading states" aria-pressed={skeletonPreviewEnabled} onClick={() => setSkeletonPreviewEnabled(value => !value)}><InspectableText>Skeleton preview</InspectableText></button>
        <button type="button" aria-pressed={paletteLabOpen} onClick={() => setPaletteLabOpen(value => !value)}>Palette lab</button>
        <button type="button" aria-label="Hide design inspector panel" onClick={togglePanel}><kbd>H</kbd> Hide</button>
        <button type="button" aria-label="Reset design inspector" onClick={() => cycle("Escape")}><kbd>esc</kbd></button>
      </div>
    </aside>}
  </InspectionContext.Provider>;
}

function textContent(children: ReactNode): string {
  return Children.toArray(children).map(child => {
    if (typeof child === "string" || typeof child === "number") return String(child);
    return isValidElement<{ children?: ReactNode }>(child) ? textContent(child.props.children) : "";
  }).join("");
}

function ScrambledLabel({ text, onEnd }: { text: string; onEnd: () => void }) {
  const { ref } = useColorScramble({
    ...FILTER_SCRAMBLE, text, playOnMount: true,
    // Keep long prose transitions as quick as the short filter labels.
    step: Math.max(1, Math.ceil(text.length / 24)),
    onAnimationEnd: onEnd,
  });
  return <span ref={ref}>{text}</span>;
}

type TextDetails = { token: string; metrics: string; colorToken: string; hex: string };
const INITIAL_DETAILS: TextDetails = { token: "unassigned", metrics: "", colorToken: "unassigned", hex: "#000000" };

/** Plain text unless the debug inspector is on, so production pays for nothing. */
export function InspectableText({ children, text }: { children: ReactNode; text?: string }) {
  return useContext(InspectionContext).enabled ? <MeasuredText text={text}>{children}</MeasuredText> : <>{children}</>;
}

/** Original React children stay mounted so clocks, filters, and media keep working. */
function MeasuredText({ children, text }: { children: ReactNode; text?: string }) {
  const inspection = useContext(InspectionContext);
  const element = useRef<HTMLSpanElement>(null);
  const [details, setDetails] = useState(INITIAL_DETAILS);
  const [renderedText, setRenderedText] = useState<string | null>(null);
  const [finishedRevision, setFinishedRevision] = useState(0);
  const reducedMotion = useReducedMotion();
  const originalText = text ?? renderedText ?? textContent(children);

  useEffect(() => {
    const node = element.current;
    if (!node) return;
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      if (text === undefined) setRenderedText(node.querySelector(".inspectable-original")?.textContent ?? textContent(children));
      const style = getComputedStyle(node);
      let token = "unassigned";
      for (let ancestor: Element | null = node; ancestor; ancestor = ancestor.parentElement) {
        const name = Array.from(ancestor.classList).find(name => name.startsWith("text-") && style.getPropertyValue(`--type-${name.slice(5)}`).trim());
        if (name) { token = name.slice(5); break; }
      }
      // Report the style that's rendering while F previews everything in sans.
      if (document.documentElement.dataset.typePreview === "sans") token = token.replace("Serif", "Sans");
      const hex = colorToHex(style.color);
      const candidate = style.getPropertyValue("--inspect-color-token").trim();
      const colorToken = candidate && colorToHex(style.getPropertyValue(`--${candidate}`)) === hex ? candidate : "unassigned";
      const next = { token, metrics: formatTextMetrics(style.fontSize, style.lineHeight), colorToken, hex };
      setDetails(current => Object.keys(next).every(key => current[key as keyof TextDetails] === next[key as keyof TextDetails]) ? current : next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    document.fonts.ready.then(measure);
    const timer = !isLabelMode(inspection.mode) ? undefined : window.setInterval(measure, 250);
    measure();
    return () => { cancelled = true; observer.disconnect(); window.removeEventListener("resize", measure); window.clearInterval(timer); };
  }, [inspection.mode, originalText, children, text]);

  const active = isLabelMode(inspection.mode);
  const returning = !active && !reducedMotion && isLabelMode(inspection.previousMode) && finishedRevision < inspection.revision;
  const showLabel = active || returning;
  const value = inspection.mode === "type-token" ? details.token
    : inspection.mode === "type-metrics" ? details.metrics
    : inspection.mode === "color-token" ? details.colorToken
    : inspection.mode === "color-hex" ? details.hex : originalText;
  const label = active ? `${originalText.match(/^\s+/)?.[0] ?? ""}${value}${originalText.match(/\s+$/)?.[0] ?? ""}` : value;
  const onEnd = useCallback(() => setFinishedRevision(inspection.revision), [inspection.revision]);

  return <span ref={element} className="inspectable-text" data-inspect-style={details.token} data-inspect-color={details.colorToken} data-inspect-metrics={details.metrics} data-inspect-hex={details.hex}>
    <span className={showLabel ? "inspectable-original is-concealed" : "inspectable-original"}>{children}</span>
    {showLabel && <span className="inspectable-label" aria-hidden="true">
      {reducedMotion ? label : <ScrambledLabel key={inspection.revision} text={label} onEnd={onEnd} />}
    </span>}
  </span>;
}

/** The page frame is the outermost padding layer, so it gets its own color. */
type SpacingAreaKind = SpacingKind | "frame";
type SpacingArea = { box: Box; value: string; kind: SpacingAreaKind; floating?: boolean };
const SKIPPED_ELEMENTS = ".spacing-overlay, .design-inspector, script, style, noscript, template";

function inFlowChildren(element: Element): HTMLElement[] {
  return Array.from(element.children).flatMap(child => {
    if (!(child instanceof HTMLElement)) return [];
    const style = getComputedStyle(child);
    if (style.display === "contents") return inFlowChildren(child);
    if (style.display === "none" || style.position === "absolute" || style.position === "fixed") return [];
    return [child];
  });
}

/** Fixed or absolute layers (tooltips, popovers) float over the page rather than spanning it. */
function isFloating(element: HTMLElement) {
  for (let node: HTMLElement | null = element; node && node !== document.body; node = node.parentElement) {
    const { position } = getComputedStyle(node);
    if (position === "fixed" || position === "absolute") return true;
  }
  return false;
}

function isVisible(element: HTMLElement, rect: DOMRect) {
  if (rect.width < 1 || rect.height < 1) return false;
  if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) return false;
  return element.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
}

/** Collects the mode's padding, margins, and flex/grid gaps along one axis in viewport coordinates, in paint order. */
function measureSpacing(mode: InspectionMode): SpacingArea[] {
  const kinds = spacingKinds(mode);
  const found: Record<SpacingAreaKind, SpacingArea[]> = { frame: [], margin: [], padding: [], gap: [] };
  const vertical = mode.endsWith("-y");
  for (const element of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
    if (element.closest(SKIPPED_ELEMENTS)) continue;
    const rect = element.getBoundingClientRect();
    if (!isVisible(element, rect)) continue;
    const style = getComputedStyle(element);
    const px = (property: string) => Number.parseFloat(style.getPropertyValue(property)) || 0;
    const floating = vertical && isFloating(element);
    const inner = {
      left: rect.left + px("border-left-width"), right: rect.right - px("border-right-width"),
      top: rect.top + px("border-top-width"), bottom: rect.bottom - px("border-bottom-width"),
    };

    if (kinds.includes("padding")) {
      const kind = element.hasAttribute("data-page-frame") ? "frame" : "padding";
      const [start, end] = vertical ? [px("padding-top"), px("padding-bottom")] : [px("padding-left"), px("padding-right")];
      if (start > 0) found[kind].push({ floating, kind, value: formatPixels(start), box: vertical
        ? { ...inner, bottom: inner.top + start } : { ...inner, right: inner.left + start } });
      if (end > 0) found[kind].push({ floating, kind, value: formatPixels(end), box: vertical
        ? { ...inner, top: inner.bottom - end } : { ...inner, left: inner.right - end } });
    }

    if (kinds.includes("margin")) {
      // Negative margins pull elements into each other and have no area to draw.
      const [start, end] = vertical ? [px("margin-top"), px("margin-bottom")] : [px("margin-left"), px("margin-right")];
      if (start > 0) found.margin.push({ floating, kind: "margin", value: formatPixels(start), box: vertical
        ? { left: rect.left, right: rect.right, top: rect.top - start, bottom: rect.top }
        : { left: rect.left - start, right: rect.left, top: rect.top, bottom: rect.bottom } });
      if (end > 0) found.margin.push({ floating, kind: "margin", value: formatPixels(end), box: vertical
        ? { left: rect.left, right: rect.right, top: rect.bottom, bottom: rect.bottom + end }
        : { left: rect.right, right: rect.right + end, top: rect.top, bottom: rect.bottom } });
    }

    if (!kinds.includes("gap") || !/flex|grid/.test(style.display) || px(vertical ? "row-gap" : "column-gap") <= 0) continue;
    const content = {
      left: inner.left + px("padding-left"), right: inner.right - px("padding-right"),
      top: inner.top + px("padding-top"), bottom: inner.bottom - px("padding-bottom"),
    };
    const items = inFlowChildren(element).map(child => child.getBoundingClientRect()).filter(box => box.width > 0 && box.height > 0);
    for (const box of gapBoxes(content, items, vertical ? "vertical" : "horizontal")) {
      found.gap.push({ floating, kind: "gap", box, value: formatPixels(vertical ? box.bottom - box.top : box.right - box.left) });
    }
  }
  const areas = [...found.frame, ...kinds.flatMap(kind => found[kind])];
  if (!vertical) return areas;
  // Vertical spacing reads as horizontal bands across the whole page; draw each band once.
  const seen = new Set<string>();
  return areas.flatMap(area => {
    if (area.floating) return [area];
    const key = `${area.kind}:${Math.round(area.box.top)}:${Math.round(area.box.bottom)}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ ...area, box: { ...area.box, left: 0, right: document.documentElement.clientWidth } }];
  });
}

/** Grid-paper overlay with each spacing value centered in its area; rebuilt as the page scrolls, resizes, or animates. */
function SpacingOverlay({ mode }: { mode: InspectionMode }) {
  const [areas, setAreas] = useState<SpacingArea[]>([]);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => { frame = 0; setAreas(measureSpacing(mode)); });
    };
    schedule();
    const timer = window.setInterval(schedule, 300);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [mode]);

  return <div className="spacing-overlay" aria-hidden="true">
    {areas.map(({ box, value, kind }, index) => <div key={index} className={`spacing-area is-${kind}`} style={{
      left: box.left, top: box.top, width: box.right - box.left, height: box.bottom - box.top,
    }}>
      <span className="spacing-value text-captionSans">
        {reducedMotion ? value : <ScrambledLabel key={`${mode}-${value}`} text={value} onEnd={noop} />}
      </span>
    </div>)}
  </div>;
}

function noop() {}
