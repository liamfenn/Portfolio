type AgentFaceOptions = { hot?: boolean; selected?: boolean; tintOpacity?: string; hoverStep?: string };
const milliseconds = (value: string) => parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);

/** The face and its selected tint share one SVG clock, so their colors cannot drift apart. */
export function agentAvatarSource(color: string, eye: string, lookDuration: string, blinkDuration: string, reducedMotion: boolean, blinkColors: string[] = [], blinkTarget: "eyes" | "background" = "eyes", options: AgentFaceOptions = {}) {
  const hot = options.hot && !reducedMotion;
  const target = hot ? "eyes" : blinkTarget;
  const initialColor = target === "background" ? color : eye;
  const colors = blinkColors.length ? [initialColor, ...blinkColors.filter(color => color !== initialColor)] : [];
  if (colors.length < 2) colors.length = 0;
  if (colors.length % 2) colors.push(colors[1]);
  const cycles = colors.length / 2;
  const duration = milliseconds(blinkDuration) * cycles;
  // Palette steps land at the two closed-eye points of each blink cycle.
  const colorFrames = colors.map((_, index) => `${(Math.floor(index / 2) * 100 + (index % 2 ? 78 : 40)) / cycles}%{fill:${colors[(index + 1) % colors.length]}}`).join("");
  const hoverFrames = colors.map((color, index) => `${index / colors.length * 100}%{fill:${color}}`).join("");
  const paletteAnimation = colors.length ? `${hot ? "hover-color" : "blink-color"} ${hot ? milliseconds(options.hoverStep ?? blinkDuration) * colors.length : duration}ms steps(1,end) infinite` : "";
  const eyesAnimation = hot ? paletteAnimation : `blink ${blinkDuration} ease-in-out infinite${paletteAnimation && target === "eyes" ? `,${paletteAnimation}` : ""}`;
  const backgroundAnimation = options.selected || target === "background" ? paletteAnimation : "";
  const motion = reducedMotion ? "" : `<style>
    .look{animation:look ${lookDuration} ease-in-out infinite}
    .blink{transform-origin:16px 16px;${eyesAnimation ? `animation:${eyesAnimation}` : ""}}
    ${backgroundAnimation ? `.background{animation:${backgroundAnimation}}` : ""}
    ${colors.length ? `@keyframes blink-color{0%{fill:${initialColor}}${colorFrames}100%{fill:${initialColor}}}@keyframes hover-color{${hoverFrames}100%{fill:${initialColor}}}` : ""}
    @keyframes look{0%,15%,100%{transform:translate(0,0)}22%,38%{transform:translate(2px,0)}46%,62%{transform:translate(-2px,1px)}70%,84%{transform:translate(0,-1px)}}
    @keyframes blink{0%,38%,42%,76%,80%,100%{transform:scaleY(1)}40%,78%{transform:scaleY(.08)}}
    @media(prefers-reduced-motion:reduce){.look,.blink,.background{animation:none}}
  </style>`;
  const background = options.selected ? eye : color;
  const opacity = options.selected ? options.tintOpacity ?? "0" : "1";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${motion}<path class="background" fill="${background}" opacity="${opacity}" d="M0 0h32v32H0z"/><g class="look"><g class="blink" fill="${eye}"><rect x="9" y="13" width="4" height="7" rx="1"/><rect x="19" y="13" width="4" height="7" rx="1"/></g></g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
