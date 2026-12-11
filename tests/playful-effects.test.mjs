import test from "node:test";
import assert from "node:assert/strict";
import Matter from "matter-js";
import { captureStrength, closestOnSegment, touchIntent, entryPoint, exitPoint, sideEntryPoint, pocketForce, smoothstep, pushImpulse, releaseDelay, segmentDistance, selectSwarmSources, separationForce, springStep, swarmCount, wanderForce, zoneForce, zoneRadius } from "../src/lib/glyph-physics.ts";
import { DEFAULT_GLYPHS, DEFAULT_PALETTE, PALETTE_CANDIDATES, colorsFromVotes, contrastOnWhite, glyphColors, paletteInk, withColorAlpha, parsePalettePreferences } from "../src/lib/palette-toy.ts";

test("the swarm takes its share of on-screen letters, capped for long pages", () => {
  assert.equal(swarmCount(0, 0.7), 0);
  assert.equal(swarmCount(100, 0.7), 70);
  assert.equal(swarmCount(5000, 0.7), 520);
  assert.equal(swarmCount(100, 2), 100);
});
test("full-text regions donate every source without changing the navigation's share", () => {
  const body = Array.from({ length: 20 }, (_, id) => ({ id, body: true }));
  const navigation = Array.from({ length: 100 }, (_, id) => ({ id, body: false }));
  const sources = [...body, ...navigation];
  const chosen = selectSwarmSources(sources, 0.7, source => source.body, () => 0.5);
  assert.ok(body.every(source => chosen.includes(source)));
  assert.equal(chosen.filter(source => !source.body).length, 70);
  assert.equal(new Set(chosen).size, chosen.length);
  assert.deepEqual(sources, [...body, ...navigation], "sampling preserves the original source order");
  assert.deepEqual(selectSwarmSources(sources, 0, source => source.body), body);
});
test("ordinary pages retain their shared sampling cap", () => {
  const sources = Array.from({ length: 1000 }, (_, id) => id);
  assert.equal(selectSwarmSources(sources, 0.7, () => false).length, 520);
  assert.equal(selectSwarmSources(sources.slice(0, 100), 0.7, () => false).length, 70);
});
test("letters nearest the globe are released first", () => {
  assert.equal(releaseDelay(0, 800), 0);
  assert.ok(releaseDelay(200, 800) < releaseDelay(600, 800));
  assert.equal(releaseDelay(2000, 800), 280);
});
test("segment geometry catches fast sweeps between pointer events", () => {
  assert.equal(segmentDistance({x:50,y:30},{x:0,y:0},{x:100,y:0}), 30);
  assert.equal(segmentDistance({x:3,y:4},{x:0,y:0},{x:0,y:0}), 5);
  assert.deepEqual(closestOnSegment({x:150,y:10},{x:0,y:0},{x:100,y:0}), {x:100,y:0});
});
test("the zone is faint inside and firms up past its edge", () => {
  const radius = 150;
  const inside = zoneForce({x:100,y:0}, radius), outside = zoneForce({x:400,y:0}, radius);
  assert.ok(inside.x > 0 && outside.x > inside.x * 3, "strays past the edge are pulled back much harder");
  assert.deepEqual(zoneForce({x:0,y:0}, radius), {x:0,y:0});
  assert.deepEqual(zoneForce({x:300,y:0}, radius, 0), {x:0,y:0});
});
test("letters right at the cursor are eased out of its pocket", () => {
  assert.ok(pocketForce({x:10,y:0}).x > 0);
  assert.ok(pocketForce({x:0,y:-10}).y < 0);
  assert.deepEqual(pocketForce({x:80,y:0}), {x:0,y:0});
});
test("a letter floats free, is sucked in, then relaxes to the ambient pull", () => {
  assert.equal(captureStrength(200, 500, 800), 0, "still floating");
  const suction = captureStrength(1300, 500, 800);
  assert.ok(suction > 1.5, "suction is stronger than the resting pull");
  assert.ok(Math.abs(captureStrength(10_000, 500, 800) - 1) < 1e-9, "settles back to the resting pull");
});
test("each letter's pull fades in smoothly", () => {
  assert.equal(smoothstep(-1), 0); assert.equal(smoothstep(2), 1); assert.equal(smoothstep(0.5), 0.5);
  assert.ok(smoothstep(0.1) < 0.1, "a soft start");
});
test("the zone grows with the swarm and the spacing", () => {
  assert.ok(zoneRadius(240) > zoneRadius(60));
  assert.ok(zoneRadius(240, 30) > zoneRadius(240, 20));
  assert.equal(zoneRadius(0), 60);
});
test("neighbours ease apart only inside the spacing", () => {
  assert.ok(separationForce(5, 0, 22).x > 0);
  assert.ok(separationForce(5, 0, 22).x > separationForce(15, 0, 22).x);
  assert.deepEqual(separationForce(30, 0, 22), {x:0,y:0});
  assert.ok(separationForce(0, 0, 22).x > 0, "overlapping letters still separate");
});
test("off-screen letters enter from the nearest screen edge", () => {
  assert.deepEqual(entryPoint({x:200,y:-500}, 800, 600), {x:200,y:8});
  assert.deepEqual(entryPoint({x:900,y:1400}, 800, 600), {x:792,y:592});
  assert.deepEqual(entryPoint({x:300,y:300}, 800, 600), {x:300,y:300});
  // Phones split off-screen letters between the sides, at a height inside the viewport.
  assert.deepEqual(sideEntryPoint({x:200,y:-500}, 400, 800, () => 0), {x:8,y:8});
  assert.deepEqual(sideEntryPoint({x:200,y:-500}, 400, 800, () => 0.75), {x:392,y:596});
  assert.deepEqual(sideEntryPoint({x:200,y:1400}, 400, 800, () => 0.25).x, 8);
  assert.deepEqual(sideEntryPoint({x:900,y:300}, 400, 800, () => 0.75).x, 392);
  assert.deepEqual(sideEntryPoint({x:200,y:300}, 400, 800), {x:200,y:300});
});
test("hover-only letters exit completely beyond the nearest viewport edge", () => {
  assert.deepEqual(exitPoint({x:10,y:300}, 800, 600, 30), {x:-30,y:300});
  assert.deepEqual(exitPoint({x:790,y:300}, 800, 600, 30), {x:830,y:300});
  assert.deepEqual(exitPoint({x:400,y:10}, 800, 600, 30), {x:400,y:-30});
  assert.deepEqual(exitPoint({x:400,y:590}, 800, 600, 30), {x:400,y:630});
  let state = {position: 400, velocity: 0};
  const target = exitPoint({x:400,y:590}, 800, 600, 30);
  for (let i = 0; i < 240; i++) state = springStep(state.position, state.velocity, target.y, 3.5, 1 / 60);
  assert.ok(state.position > 600, "the spring carries the letter offscreen without a return slot");
});
test("the exit spring settles on its target without overshooting", () => {
  let state = { position: 0, velocity: 0 }, peak = 0;
  for (let i = 0; i < 120; i++) { state = springStep(state.position, state.velocity, 100, 10, 1 / 60); peak = Math.max(peak, state.position); }
  assert.ok(Math.abs(state.position - 100) < 0.5);
  assert.ok(peak <= 100.01);
});
test("a moving pointer pushes nearby letters away from its path", () => {
  const above = pushImpulse({x:50,y:-20}, {x:40,y:0}, {x:60,y:0});
  assert.ok(above.y < 0, "a letter above the path is pushed up");
  const onPath = pushImpulse({x:50,y:0}, {x:40,y:0}, {x:60,y:0});
  assert.ok(Math.hypot(onPath.x, onPath.y) > 0, "a letter on the path is still moved");
  assert.deepEqual(pushImpulse({x:50,y:-200}, {x:40,y:0}, {x:60,y:0}), {x:0,y:0});
  assert.deepEqual(pushImpulse({x:50,y:-20}, {x:40,y:0}, {x:40,y:0}), {x:0,y:0});
  const slow = pushImpulse({x:50,y:-20}, {x:48,y:0}, {x:52,y:0});
  const fast = pushImpulse({x:50,y:-20}, {x:0,y:0}, {x:100,y:0});
  assert.ok(Math.abs(fast.y) > Math.abs(slow.y), "faster gestures push harder");
});
test("ambient drift stays far weaker than the anchor pull", () => {
  const drift = wanderForce(0.3);
  assert.ok(Math.hypot(drift.x, drift.y) < zoneForce({x:300,y:0}, 150).x / 3);
  assert.deepEqual(wanderForce(1, 0), {x:0,y:0});
});
test("saved glyph controls retain votes and clamp values", () => {
  const saved = parsePalettePreferences(JSON.stringify({ glyphs: { pull: 8, bounce: -1, amount: 0.4 }, votes: { "#F66754": true, "#B9A7E8": true }, cuts: ["#F66754", "#000000"] }));
  assert.equal(saved.glyphs.pull, 3); assert.equal(saved.glyphs.bounce, 0);
  assert.equal(saved.glyphs.amount, 0.4); assert.equal(saved.votes["#F66754"], true);
  assert.equal(saved.votes["#B9A7E8"], undefined, "votes on retired colours are ignored");
  assert.deepEqual(saved.cuts, ["#F66754"], "only cuts of current candidates are kept");
  assert.deepEqual(parsePalettePreferences(null).glyphs, DEFAULT_GLYPHS);
});

test("a pushed letter floats back into the zone in zero gravity", () => {
  const { Engine, Bodies, Body, Composite } = Matter;
  const engine = Engine.create(); engine.gravity.y = 0;
  const anchor = { x: 300, y: 300 }, radius = 80;
  const glyph = Bodies.rectangle(340, 300, 8, 10, { frictionAir: 0.035 });
  Composite.add(engine.world, glyph);
  Body.setVelocity(glyph, pushImpulse(glyph.position, {x:300,y:300}, {x:330,y:300}, 3));
  for (let i = 0; i < 30; i++) Engine.update(engine, 1000 / 60);
  const pushed = Math.hypot(glyph.position.x - anchor.x, glyph.position.y - anchor.y);
  assert.ok(pushed > radius, "the push should carry the letter out of the zone");
  for (let i = 0; i < 600; i++) {
    const pull = zoneForce({ x: anchor.x - glyph.position.x, y: anchor.y - glyph.position.y }, radius);
    Body.applyForce(glyph, glyph.position, { x: pull.x * glyph.mass, y: pull.y * glyph.mass });
    Engine.update(engine, 1000 / 60);
  }
  assert.ok(Math.hypot(glyph.position.x - anchor.x, glyph.position.y - anchor.y) < radius, "the letter should float back inside the zone");
  Engine.clear(engine);
});

test("a touch reads as play or scroll from how it begins", () => {
  const read = (x, y, elapsedMs, onSwarm = false) => touchIntent({ delta: { x, y }, elapsedMs, onSwarm });
  assert.equal(read(0, -20, 16), "scroll", "a vertical drag from open space scrolls");
  assert.equal(read(4, -20, 16), "scroll", "slightly off vertical still scrolls");
  assert.equal(read(15, -10, 16), "play", "a sideways start is play");
  assert.equal(read(0, -20, 200), "play", "resting before moving is play");
  assert.equal(read(0, 6, 16, true), "play", "a slow drag that starts on the swarm is play");
  assert.equal(read(0, -40, 16, true), "scroll", "a fast flick scrolls even from the swarm");
  assert.equal(read(0, -200, 200), "scroll", "a long fast first move is not a rest");
});

test("the palette spans the hue wheel and reads on white", () => {
  assert.equal(PALETTE_CANDIDATES.length, 64);
  assert.equal(new Set(PALETTE_CANDIDATES.map(color => color.hex)).size, 64, "no duplicate colours");
  assert.equal(DEFAULT_PALETTE.length, 29, "the quiz picks, less Light Apricot");
  assert.equal(DEFAULT_PALETTE.some(color => color.name === "Light Apricot"), false);
  assert.equal(glyphColors(DEFAULT_PALETTE).length, 26, "all but the three palest yellows colour the glyphs");
  const glyphReady = PALETTE_CANDIDATES.filter(color => contrastOnWhite(color.hex) >= 1.5);
  assert.ok(glyphReady.length >= 55, "most candidates read as thin glyphs on white");
  assert.ok(Math.abs(contrastOnWhite("#000000") - 21) < 0.01 && Math.abs(contrastOnWhite("#FFFFFF") - 1) < 0.01);
});
test("glyph effects skip colours that vanish on white, the palette keeps them", () => {
  const palette = colorsFromVotes({ "#F2E309": true, "#F66754": true });
  assert.deepEqual(palette.map(color => color.name), ["Tomato", "Highlighter"]);
  assert.deepEqual(glyphColors(palette).map(color => color.name), ["Tomato"]);
  assert.deepEqual(glyphColors(colorsFromVotes({ "#F2E309": true })).map(color => color.name), ["Highlighter"], "an all-pale palette still colours the glyphs");
  assert.deepEqual(colorsFromVotes({ "#F66754": true, "#F2E309": true }, ["#F66754"]).map(color => color.name), ["Highlighter"], "the final cut drops a kept colour");
});


test("dark palette ink retains its hue with a bounded alpha instead of dimming page content", () => {
  assert.equal(withColorAlpha("#8BBEFF", .72), "#8BBEFFb8");
  assert.equal(withColorAlpha("#8BBEFF", 1), "#8BBEFF");
  assert.equal(withColorAlpha("#8BBEFF", -1), "#8BBEFF00");
  assert.equal(paletteInk("#8BBEFF"), "color-mix(in srgb,#8BBEFF var(--palette-ink-strength),transparent)");
});
