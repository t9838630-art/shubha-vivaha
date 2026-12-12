# Shubha Vivaha — Traditional South Indian Luxury Wedding Invitation

A mobile-first, single-scene-at-a-time wedding invitation for **Bhuvaneshwari & Kesavan** built with **React**, **Vite**, **GSAP**, and **Lucide React**.

---

## Architecture & Scenes

1. **Scene 1 — Palace Door Video Entrance** ([Scene1DoorEntrance.jsx](src/components/scenes/Scene1DoorEntrance.jsx))
   - Uses a `9:16` (`1080×1920`) palace door-opening video (`/assets/entrance/door-opening.mp4` + optional `.webm` & poster) inside `.entrance-stage`.
   - Full-screen on mobile portrait; centered `9:16` frame with blurred/darkened maroon side backdrop on desktop landscape.
   - Coordinates audio with `MusicController` and transitions once to Couple Reveal.
2. **Scene 2 — Couple Reveal** ([Scene2CoupleReveal.jsx](src/components/scenes/Scene2CoupleReveal.jsx))
3. **Scene 3 — Scratch-to-Reveal Date** ([Scene3ScratchDate.jsx](src/components/scenes/Scene3ScratchDate.jsx))
   - HTML5 Canvas `destination-out` gold-foil scratch card with a coarse `32×16` grid tracker, keyboard-focusable `Reveal Date` button, and `aria-live="polite"` date region.
4. **Scene 4 — Invitation Message** ([Scene4InvitationMessage.jsx](src/components/scenes/Scene4InvitationMessage.jsx)) *(lazy-loaded)*
5. **Scene 5 — The Wedding Celebrations** ([Scene5WeddingAgenda.jsx](src/components/scenes/Scene5WeddingAgenda.jsx)) *(lazy-loaded)*
   - Alternating zigzag timeline (Engagement → Wedding → Reception) on desktop; left-aligned stack on mobile.
6. **Scene 6 — Live Muhurtham Countdown** ([Scene6Countdown.jsx](src/components/scenes/Scene6Countdown.jsx)) *(lazy-loaded)*
7. **Scene 7 — Dress Code & Palette** ([Scene7DressCode.jsx](src/components/scenes/Scene7DressCode.jsx)) *(lazy-loaded)*
8. **Scene 8 — Final Invitation & RSVP** ([Scene8FinalRSVP.jsx](src/components/scenes/Scene8FinalRSVP.jsx)) *(lazy-loaded)*
   - Posts to `VITE_RSVP_ENDPOINT` with loading, validation, and retry states.

### Petal System
[RosePetalEffect.jsx](src/components/ui/RosePetalEffect.jsx) renders lightweight CSS/SVG petals (`jasmine`, `rose`, or `marigold` via `weddingData.agenda.petalStyle`) on the Couple, Invitation, Agenda, and RSVP scenes only. It pauses when the tab is hidden or the entrance video is playing and respects `prefers-reduced-motion`.

---

## Customizing Content & Media

- **Content**: Edit [src/data/weddingData.js](src/data/weddingData.js). Missing optional fields (parents, lineage, subtitles, phone/email, hashtag) are hidden gracefully by all components.
- **RSVP Endpoint**: Copy `.env.example` to `.env` and set `VITE_RSVP_ENDPOINT` (Formspree, Google Apps Script, Web3Forms, or a serverless function).
- **Audio**: Place an MP3 in `public/assets/audio/` and set `audio.audioSrc` in `weddingData.js`. When empty, `MusicController` plays a synthesized `"Ambient Music"` tanpura drone.
- **OG Image**: Replace `public/og-image.jpg` (`1200×630`) with custom photography if desired.

---

## Design Notes

### Inline SVG Ornaments (`src/components/ui/ornaments/`)
- **`TempleBorder`** — Gopuram-inspired scalloped frame with corner motifs used by `TempleFrame`.
- **`KolamDivider`** — Dot-and-loop kolam divider that draws itself (`stroke-dashoffset`) on enter via `IntersectionObserver`.
- **`LotusMedallion`** — Layered 8-petal lotus backdrop with optional 40s rotation.
- **`MangoLeafTorana`** — Swaying mango-leaf and marigold garland across Scenes 2, 4, and 8.
- **`DiyaLamp`** — Brass temple lamp with `#FFC66B` flame pulse beside headings.
- **`PaisleyCorner`** — Mango/kolam corner motif.
- **`DesktopTemplePillars`** — Flanking temple pillars with brass capitals on `>= 1024px` viewports.

### Design Tokens (`src/styles/tokens.css`)
- **Colors**: Ivory `#F6F0E5`, Antique Gold `#B08A4A` (`#7A5A22` for accessible small text), Temple Maroon `#642B35`, Temple Night `#1A0B0E`, Lamp Glow `#FFC66B`.
- **Gradients & Motion**: `--gold-foil`, `--ease-silk` (`cubic-bezier(0.22, 1, 0.36, 1)`), `.gold-text` shimmer, and zari woven-silk CSS background texture.

### Switching Effects Off
- **Lite Mode Toggle**: The sparkle button next to the audio toggle in the top-right corner disables particles, bokeh, shimmer, curtain wipes, and parallax. It auto-enables on `prefers-reduced-motion: reduce` or `navigator.connection.saveData`.
- **Low-Power Hardware**: Devices with `navigator.hardwareConcurrency <= 4` automatically halve particle counts and disable pointer parallax.
- **Tab Visibility**: All CSS/canvas/petal animations pause when `document.hidden` is true.

---

## Assets to Supply

Place your final media files under `public/assets/` and reference them in `src/data/weddingData.js`:

1. **Bride & Groom Portraits**: `1200×1600` (`3:4` portrait, JPG/WebP) → `couple.bride.portraitUrl`, `couple.groom.portraitUrl`
2. **Event Photographs** (Engagement, Wedding, Reception): `1600×1000` (`16:10` landscape, JPG/WebP) → `agenda.events[*].imageUrl`
3. **Open Graph Image**: `1200×630` (`public/og-image.jpg`, replace placeholder with custom photography if desired)
4. **Optional Carnatic Audio Track**: MP3 in `public/assets/audio/` → `audio.audioSrc` (when empty, `MusicController` plays a synthesized `"Ambient Music"` tanpura drone).

---

## Compressing the Entrance Video & Extracting Poster

Run `ffmpeg` locally to optimize `door-opening.mp4` under 2.5 MB, generate a WebM VP9 fallback, and extract the closed-door poster frame:

```bash
# 1. Extract first frame as poster
ffmpeg -i public/assets/entrance/door-opening.mp4 -vframes 1 -q:v 2 public/assets/entrance/door-poster.jpg

# 2. Compress H.264 MP4 (720x1280, CRF 28, faststart; add -an if silent)
ffmpeg -i public/assets/entrance/door-opening.mp4 -vf scale=720:1280 -c:v libx264 -crf 28 -preset slow -movflags +faststart -c:a aac -b:a 96k public/assets/entrance/door-opening-opt.mp4

# 3. Generate WebM VP9 version
ffmpeg -i public/assets/entrance/door-opening.mp4 -vf scale=720:1280 -c:v libvpx-vp9 -crf 34 -b:v 0 -c:a libopus public/assets/entrance/door-opening.webm
```

Set `entrance.posterUrl` and `entrance.videoWebmSrc` in `src/data/weddingData.js` once generated.

---

## Development & Vercel Deployment

```bash
npm install
npm run dev      # Local development server
npm run lint     # ESLint check
npm run build    # Production build to dist/
```

Deploy to **Vercel**:
1. Push the repository to GitHub/GitLab/Bitbucket and import it in Vercel (Framework Preset: **Vite**).
2. Add `VITE_RSVP_ENDPOINT` in **Project Settings → Environment Variables**.
3. `vercel.json` is pre-configured with `immutable` caching for `/assets/*` and `no-cache` for `index.html`.
