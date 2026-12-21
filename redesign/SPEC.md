# Portfolio redesign: "The Route" (fisalkhan.pages.dev)

Decisions locked (Dec 7, 2026): Route concept. Tyre shop dropped; Vadodara is the college only. Cinematic, a bit energetic, dark. Sound off by default with a toggle. Rebuild on branch `redesign-route` in the `fisalkhan` repo; main and the live site stay untouched until approved. No deadline: quality first.

## Story (public facts only)
Cut: tyre shop scene and photos (shop projects shown as an "alongside ADX" side track), client names, shop photos, invented stats/testimonials, any "Available from" text.
1. Title card: "Fisal Khan. Frontend / full stack developer." Hard fact: 20+ pages shipped for 11 clients. Buttons: "See projects", "Download resume".
2. Vadodara: the road starts at a low-poly campus with a sign "Parul University, Vadodara". Title card: "BCA, then MCA. Learned the fundamentals here." Second line on the same card: "BCA internship: Android development." Text only, no screenshots, no app claims or features (nothing to show beyond the fact itself). Otherwise education only.
3. Kochi: iROHUB, then AutoFlow (real screenshots, live link).
4. Bengaluru: ADX Media Advertising LLP, landing pages for performance-marketing clients, 1.1s LCP. Real page screenshots, no client names.
   Second beat, same chapter: "Alongside ADX, built for the family shop in Daman": a bill-generation web app (WhatsApp delivery, OTP verification, past bills view) and the shop website. Shown as a side road branching off the main route and rejoining it, so it reads as built in parallel with the job. No shop scene, no shop photos, real screenshots only; link a project only if it is live.
5. Now: AI landing-page builder, in progress.
6. End credits: email fisalkhan.dev@gmail.com, LinkedIn, GitHub fisal-dev, resume. Real photo of Fisal appears here only.

## Look and feel
Dark near-black ground, one warm amber accent (headlight/road marking), off-white type. One display face plus one clean body face, self-hosted. Film language: title cards, hard cuts, letterbox bars, end credits. Energy comes from camera speed and snappy easing, not from effects piled on.

## Tech
React + Vite + TS + Tailwind, three + @react-three/fiber + drei, GSAP ScrollTrigger, Lenis. Camera travels a spline route; scenes are low-poly stylized sets. Scroll progress drives everything.

## Guardrails
- "Skip to projects" and "Resume" visible from second one; plain HTML sections underneath the canvas for SEO and accessibility.
- Mobile: simplified 3D (fewer objects, capped DPR). prefers-reduced-motion: static chapter stack, nothing hidden.
- Sound off by default, toggle only.
- Lighthouse mobile 95+ target, JS budget, lazy-load three.js after first paint, never touch GTM.
- Images WebP, sized, small but sharp.
- No fake numbers. Only the facts above.

## Build order (one Antigravity prompt each)
1. Scaffold + route camera + title card + chapter skeleton + fallback paths.
2. Vadodara campus scene (road starts here).
3. Kochi and Bengaluru scenes with real screenshots.
4. Now + credits + resume/contact.
5. Mobile + reduced-motion + performance.
6. Standard final polish prompts.

---

## As built (December 2026)

This section replaces any earlier detail above that disagrees with it.

- Stack: React 19, Vite, TypeScript, three, @react-three/fiber, drei, gsap. Plain CSS in `src/route/route.css`.
- One fixed canvas over a 900vh scroll spacer. `state.p` (damped scroll progress) drives the camera path, sky, lights, weather and every overlay.
- Look: PBR materials from canvas-made textures, HDRI lighting (dawn, sky, sunset, night), directional shadows (desktop), ACES tone mapping, bloom, vignette and grain. Mobile skips post-processing and shadows.
- Overlay layers (all in `src/route/`):
  - `Hero.tsx`: name, animated role line, photo card, two buttons.
  - `Story.tsx`: year counter (2020 to 2026), "02 / 05" step progress, clickable dated rail. Dates come from `STORY` in `content.ts`.
  - `Overlay.tsx`: the chapter cards, from `CHAPTERS` in `content.ts`.
  - `Work.tsx`: dialog opened from the nav and "See my work". Projects come from `WORK` in `content.ts`.
- Nav: Story, Work, Resume, Contact, plus Weather and Sound toggles (hidden on phones).
- Static fallback (`Fallback.tsx`) is the semantic HTML version for reduced motion and no WebGL, and lists Work too.
- Content rules kept: no invented stats or testimonials, no client names or client screenshots, no shop photos, no "Available from" text, sound off by default.
- Old multi-section site (`src/components`, hooks, old images) was removed. It remains in git history before commit "Designer-style layer on the road".
