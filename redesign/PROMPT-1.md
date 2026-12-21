Before starting, check every skill, plugin, MCP server and tool you have available in this workspace. Use whichever ones fit each task (design, frontend, optimization, testing, browser, deploy checks) instead of working from scratch. If a relevant skill exists, load and follow it.
Never touch GTM (it loads immediately, as-is).
Ask me before: pushing to main, production deploys, installing new packages, deleting files, .env or API keys, anything that uses paid credits.

---
# Prompt 1: scaffold the Route portfolio (branch redesign-route)

Read redesign/SPEC.md first. Work in D:\Projects\portfolio on a new branch `redesign-route`. Do not push to main.

1. Create the branch. Keep the old site's content files for reference but build the new experience in new components.
2. Ask me before installing: three, @react-three/fiber, @react-three/drei, gsap, lenis.
3. Build: fixed header (name, "See projects", "Resume", sound toggle off by default); full-screen R3F canvas with a camera moving along a CatmullRom spline driven by scroll progress (Lenis + GSAP ScrollTrigger); six empty chapter stages in this order: Vadodara (campus card: BCA and MCA, plus text line "BCA internship: Android development", no screenshots), Kochi, Bengaluru (ADX, plus a side-road beat "Alongside ADX, built for the family shop in Daman": billing app and shop website, no shop scene, no live links yet), Now, End credits (title card is stage 1) with placeholder low-poly ground; a title-card overlay with the text from the spec; letterbox bars.
4. Under the canvas, render real semantic HTML sections for every chapter (the same text), used as the reduced-motion and no-WebGL fallback.
5. Lazy-load the 3D code after first paint. Mobile: cap DPR at 1.5 and fewer objects.
6. No invented stats, no "Available from" text. Run type-check and build, push `redesign-route`, and send me the Cloudflare preview link.
