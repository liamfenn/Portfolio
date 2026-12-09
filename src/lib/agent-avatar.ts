/** A small vector face; its data URL lets the existing album-cover grid perform the swap. */
export function agentAvatarSource(color: string, eye: string, lookDuration: string, blinkDuration: string, reducedMotion: boolean, blinkColors: string[] = []) {
  const colors = blinkColors.length ? [eye, ...blinkColors.filter(color => color !== eye)] : [];
  if (colors.length % 2) colors.push(colors[1]);
  const cycles = colors.length / 2;
  const duration = parseFloat(blinkDuration) * (blinkDuration.endsWith("ms") ? 1 : 1000) * cycles;
  // Color changes land at the two closed-eye points of each blink cycle, including the loop seam.
  const colorFrames = colors.map((_, index) => `${(Math.floor(index / 2) * 100 + (index % 2 ? 78 : 40)) / cycles}%{fill:${colors[(index + 1) % colors.length]}}`).join("");
  const motion = reducedMotion ? "" : `<style>
    .look{animation:look ${lookDuration} ease-in-out infinite}.blink{transform-origin:16px 16px;animation:blink ${blinkDuration} ease-in-out infinite${colors.length ? `,eye-color ${duration}ms steps(1,end) infinite` : ""}}
    ${colors.length ? `@keyframes eye-color{0%{fill:${eye}}${colorFrames}100%{fill:${eye}}}` : ""}
    @keyframes look{0%,15%,100%{transform:translate(0,0)}22%,38%{transform:translate(2px,0)}46%,62%{transform:translate(-2px,1px)}70%,84%{transform:translate(0,-1px)}}
    @keyframes blink{0%,38%,42%,76%,80%,100%{transform:scaleY(1)}40%,78%{transform:scaleY(.08)}}
    @media(prefers-reduced-motion:reduce){.look,.blink{animation:none}}
  </style>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${motion}<path fill="${color}" d="M0 0h32v32H0z"/><g class="look"><g class="blink" fill="${eye}"><rect x="9" y="13" width="4" height="7" rx="1"/><rect x="19" y="13" width="4" height="7" rx="1"/></g></g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
