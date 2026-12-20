# City Boys

The City Boys website: one long page that works like a camera zooming into the city.
You start looking at Cairo at night, and every scroll takes you deeper into the main building:
who we are, the boys in their windows, through the glowing window into the work, and back out to the city to get in touch.

## Run it

```bash
npm install
npm run dev
```

## Where things live

| What | Where |
| --- | --- |
| The scene list (order, scroll length, resting points) | `src/scenes/index.ts` |
| One folder per scene | `src/scenes/01-city/` … |
| Brand colours and fonts | `src/styles/tokens.css` |
| Logos and brand icons (from the brand book, never redrawn) | `src/brand/marks.ts` |
| The camera (scroll timeline, smooth scroll, settling) | `src/camera/` |
| Character images (drop in PNGs; the build makes small WebP copies) | `public/characters/` |
| The boys: job, name, window, room, one-liner | `src/content/characters.json` |
| About / who we are text, contact text and links (email, Instagram, TikTok, WhatsApp) | `src/content/site.json` |
| The rooms behind each character | `src/scenes/03-boys/rooms/` |
| The work: titles, clients, tags, covers, links | `src/content/projects.json` |
| Project cover images (drop in JPG/PNG; WebP copies are made) | `public/projects/` |

## How the camera works

The page has one long scroll track with a fixed stage on top. A single GSAP timeline,
driven by ScrollTrigger, plays as the page scrolls. Each scene adds its own moves to that timeline
through `useSceneTimeline`, and lists its resting points (stops).

One scroll = one stop: any wheel notch, trackpad flick, swipe or arrow key glides the camera all the
way to the next stop, and it never stops in between. Input during a glide (and a trackpad's coasting)
is ignored, so one gesture never skips a stop. Home / End jump to the first / last stop. Dragging the
scrollbar works too: the camera settles on the nearest stop.

The exception is a scene's free stretch (`free` in `src/scenes/index.ts`): inside the projects strip,
scrolling works like a normal page while you scroll; when you stop, it eases onto the nearest project
(a clear push moves on to the next one, a tiny nudge slides back). Leaving it, at either end, takes a
new scroll.

With "reduce motion" switched on, there is no camera: scenes are plain sections, one under the other.

## Publishing

- `main` is published to GitHub Pages by `.github/workflows/deploy.yml`.
- Every pull request gets a preview link (`.github/workflows/preview.yml`).
