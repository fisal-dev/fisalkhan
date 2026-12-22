# Fisal Khan, portfolio

Portfolio of Fisal Khan, a React and full stack developer in Bengaluru.

**Live:** https://fisalkhan.pages.dev

## What's inside
- **Home:** a 3D drive from morning to night. Scrolling moves the car: past the stack, then road signs for the best projects and one for the rest, then contact.
- **/work:** every project as a highway board along one road, in plain HTML and CSS.
- A car drives across the screen between the two pages.
- With reduced motion turned on, or without WebGL, the home page is a light version with no 3D.

## Stack
React 19, TypeScript, Vite, Three.js with React Three Fiber, and CSS. Tailwind is used for its reset only.

## Run locally
```bash
npm install
npm run dev
```

Production build:
```bash
npm run build
npm run preview
```

## Where things are
- `src/world`: the 3D home page. Projects and contact links live in `data.ts`.
- `src/site`: the work page and the light home page
- `src/App.tsx`, `src/route.ts`: the two routes and the car transition

## Deploy
Cloudflare Pages. Build command `npm run build`, output directory `dist`.

## Contact
fisalkhan.dev@gmail.com, https://www.linkedin.com/in/fisalkhan
