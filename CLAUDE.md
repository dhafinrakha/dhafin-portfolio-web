# Dhafin Rakha portfolio

Vite + plain HTML, CSS and JavaScript. No framework. The user writes in Indonesian; site copy is in English.

## Commands
- `npm run dev`: local server at http://localhost:5173
- `npm run build`: production build in `dist/`

## Files
- `index.html`: all markup (nav, hero, canvas, Home)
- `src/style.css`: design tokens in `:root`, layout, breakpoints (1000px, 620px)
- `src/intro.js`: the scroll intro. Tunable constants are at the top (LENGTH, IDLE, TURNS, SMOOTH, GROW, OPEN)
- `src/sound.js`: interface sounds, synthesized with Web Audio (recipes from mitools.site / Cuelume). Links play `scan` on click; `.card` plays `release` on mouse hover
- `public/img/`: project thumbnails

## How the intro works
Progress `p` goes 0 to 1 over `LENGTH` screens of scroll.
1. The blue logo is drawn on `#blue` (canvas) and zooms until it covers the screen.
2. The same logo shape is cut out of the blue, turning the other way, and shows `#home` beneath.
3. At `p = 1`, `#home` gets class `free`: it goes from `position: fixed` to normal page scrolling, and the animation loop sleeps.

`#white` is a cloned white copy of the hero and nav, built by `intro.js` and clipped to the blue area so text stays readable. Edit the originals in `index.html`, never the clone.

## Keep
- Scrolling back to the top must replay the intro.
- `prefers-reduced-motion`: no zoom or spin, the page scrolls normally.
- Nav logo hover changes colour only (outline to full blue), no movement.
- Links marked `data-todo` have no address yet. Ask for the URL, do not invent one.
- Sounds: buttons and cards each keep their own sound. Cards sound on hover only (mouse, not touch); no sound plays before the visitor's first click or key press.

## Design source
Figma file `B2MiJEMpcARGZdX8kN2RmC`: section "Portfolio Dhafin" (Home), section "Portfolio Dhafin · Scroll intro" (storyboard, node 357:1241). Primary blue `#226fff`, ink `#32404f`, Sora for nav and headings, Inter for body.
