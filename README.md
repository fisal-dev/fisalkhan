# Fisal Khan, portfolio

My projects as objects on one 3D table. I'm Fisal Khan, a React and full stack developer in Bengaluru.

**Live:** https://fisalkhan.pages.dev

![The table with every project on it](public/assets/og-workbench.jpg)

## What's inside
- **The opening:** a toy car switches its headlights on in the dark, drives across the table, and the sun comes up.
- **The table:** scroll, or pick something up. Each object is a project: the tyre is a tyre shop's website, the coins are an expense tracker, the car is a service booking app.
- **All work (`/work`):** all 16 projects on one page. The car drives you there and back.
- **Without 3D:** with reduced motion turned on, or without WebGL 2 or a graphics card, the same table is a picture with a plain list under it.

## Built with
React 19, TypeScript, Vite and plain Three.js (no React wrapper). CSS is written by hand; Tailwind is only there for its reset.

## A few things I had to solve
- **Starting fast:** the car and table load first and hold a still picture of the headlights, while everything else loads and compiles behind it.
- **Staying smooth:** shadows are redrawn only when something moves, and the frame rate is picked once for each device and kept even.
- **Phones:** they get their own table layout and camera path, not a crop of the desktop one.
- **Never a blank page:** lost files, a stuck download or a lost graphics context start the scene over, then fall back to the picture.

## Run it
```bash
npm install
npm run dev
```

`npm run build` checks the types and builds into `dist`. `npm run lint` runs ESLint. Cloudflare Pages builds it with `npm run build`.

## Where things are
| File | What it does |
|---|---|
| `src/table/data.ts` | every project, and the contact links |
| `src/table/stage.ts` | the 3D scene: models, light, camera, the car |
| `src/table/Table.tsx` | the home page around the scene |
| `src/table/AllWork.tsx` | the page with all the work |
| `src/table/Plain.tsx` | the version without 3D |
| `src/table/route.json` | the paths the car drives |

## Credits
Car model by Eric Chadwick, Darmstadt Graphics Group, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recoloured and simplified.

## Contact
fisalkhan.dev@gmail.com, https://www.linkedin.com/in/fisalkhan
