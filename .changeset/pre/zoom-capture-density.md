---
'@domfx/browser': patch
---

Effects keep painting under browser page zoom. When a capture would pass 1,000,000 device pixels at the page's device pixel ratio, it now uses the highest lower density that fits, never below 1, and draws softer at its CSS size. `capture-budget` is reported only for a target too large even at density 1.
