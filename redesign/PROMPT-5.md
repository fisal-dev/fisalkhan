Before starting, check every skill, plugin, MCP server and tool you have available in this workspace. Use whichever ones fit each task (design, frontend, optimization, testing, browser, deploy checks) instead of working from scratch. If a relevant skill exists, load and follow it.
Never touch GTM (it loads immediately, as-is).
Ask me before: pushing to main, production deploys, installing new packages, deleting files, .env or API keys, anything that uses paid credits.

---
# Prompt 5: mobile, reduced motion, accessibility, performance (branch redesign-route)
- Mobile: simplified 3D (fewer objects, DPR capped 1.5, no post effects); touch scroll must stay smooth; letterbox bars thinner.
- prefers-reduced-motion and no-WebGL: render the semantic HTML chapter stack, nothing hidden, no scroll hijack.
- Skip link, focus rings, alt text, 44px tap targets, AA contrast, correct heading order. Sound stays off by default; toggle is keyboard reachable.
- Performance: lazy-load three.js after first paint, compress textures, dispose geometries on unmount, target Lighthouse mobile 95+ and CLS < 0.1; report the numbers.
- Test at 1440, 1024, 768, 390, 320 with Playwright screenshots; fix overflow and overlaps.
Push redesign-route and send the preview link plus the Lighthouse results.
