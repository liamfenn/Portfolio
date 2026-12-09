/** A small vector face; its data URL lets the existing album-cover grid perform the swap. */
export function agentAvatarSource(color: string, ink: string, eye: string, lookDuration: string, blinkDuration: string, reducedMotion: boolean) {
  const motion = reducedMotion ? "" : `<style>
    .look{animation:look ${lookDuration} ease-in-out infinite}.blink{transform-origin:16px 16px;animation:blink ${blinkDuration} ease-in-out infinite}
    @keyframes look{0%,15%,100%{transform:translate(0,0)}22%,38%{transform:translate(2px,0)}46%,62%{transform:translate(-2px,1px)}70%,84%{transform:translate(0,-1px)}}
    @keyframes blink{0%,38%,42%,76%,80%,100%{transform:scaleY(1)}40%,78%{transform:scaleY(.08)}}
    @media(prefers-reduced-motion:reduce){.look,.blink{animation:none}}
  </style>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${motion}<path fill="${color}" d="M0 0h32v32H0z"/><rect x="4" y="9" width="24" height="15" rx="3" fill="${ink}"/><g class="look"><g class="blink"><rect x="9" y="13" width="4" height="7" rx="1" fill="${eye}"/><rect x="19" y="13" width="4" height="7" rx="1" fill="${eye}"/></g></g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
