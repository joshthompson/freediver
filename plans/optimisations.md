## Engine performance

The game draws on a canvas, with ScoopJS's Canvas Renderer. This document records what that changed, and what's left to do.

### What the canvas changed

Measured in headless Chrome on an M-series Mac with a GPU, at 800×760 and 2× pixel density, with the diver swimming. Figures are CPU milliseconds used per second, averaged over two or three 12 second runs. Every run held 60 frames a second, so the gain is in headroom, not frame rate.

| Level | Main thread: DOM | Main thread: canvas | All of Chrome: DOM | All of Chrome: canvas |
| --- | --- | --- | --- | --- |
| Ocean | 196 | 65 | 360 | 178 |
| Cave | 202 | 94 | 556 | 264 |
| Kingdom | 44 | 29 | 214 | 92 |
| Surface | 36 | 18 | 87 | 53 |
| Hell | 92 | 34 | 148 | 80 |
| Depths | 71 | 30 | 116 | 72 |

"Main thread" is the time the page's own thread is busy. "All of Chrome" adds up the page's process and the GPU process. "DOM" is ScoopJS 0.2.0. "Canvas" is ScoopJS 0.4.0 with the steady filter change described below.

- **Style recalculation is nearly gone.** It was the largest cost on the DOM: 60–110 ms a second in the Ocean and Cave, now about 10.
- **A still screen costs a little more.** The canvas repaints every frame, where the DOM did nothing when nothing moved. Sitting on a level's opening dialogue, all of Chrome uses 80–90 ms a second, up from about 60.
- **Colour filters need ScoopJS 0.4.1.** On 0.4.0, Chrome filters an image again every time it's drawn, so the Cave's 80 dimmed plants cost its GPU process 378 ms a second (252 on the DOM), and the Cave as a whole comes out no better than the DOM. The change in [scoopjs#9](https://github.com/joshthompson/scoopjs/pull/9) filters an image once when its filter isn't changing, which brings that to 110.

### Future optimisations

- **Starfish glow:** on-screen starfish rebuild a `filter` of `drop-shadow`, `brightness` and `hue-rotate` every tick. A filter that changes is drawn through the canvas's filter on every paint, which is the slow path.
  - Draw the glow in a Draw Hook from a pre-blurred image (`blurredImage` in `engine/utils/draw.ts`), pulsing its alpha. Keep `hue-rotate` as a filter that only changes when a starfish respawns, so the engine can keep a filtered copy.
  - The octopus's `hue-rotate` follows a signal too. Check how often it changes.
- **Off-screen work in general:** `scene.isOnCanvas` could gate purely visual work per tick for creatures that roam the whole level. The realm levels are the ones to check.
- **Solid rects per tick:** `getSolidControllerRects()` builds a new array for every `blockedBySolid` controller each tick. Build it once per tick and reuse it. This is small now, but grows with more solid walls or divers in multiplayer.
- **Not yet profiled:** Corgosphere, Trigger Fish Lair, Fried Egg, and Multiplayer with several Puppets.
- **Real devices:** all numbers come from headless Chrome on an M-series Mac. Check a phone, and Safari, where filters and a large canvas may cost differently.
- **Benchmark harness:** the scripts used for these numbers aren't in the repo. A `scripts/bench` that builds, opens each level by name, swims the diver, and reports Chrome's `Performance.getMetrics` and each process's CPU time per second would make regressions easy to catch. Measure the GPU process as well as the page: the filter cost above didn't show on the main thread at all.
- **Load time and memory:** the biggest images are PNGs of 0.8–1.9 MB: the two menu backgrounds, the scrambled egg monster, the cave wall and `alert`. WebP or AVIF would cut download size, the PWA precache (about 26 MB) and decode time. The 2.6 MB `ocean1.mp3` is the largest file of all. This doesn't affect frame time.
