# DESIGN PLAN: Mix Portfolio v2 — Next-Gen 3D Experience

## Core Concept: "Code as Material"
The portfolio itself is a piece of software craft — a living, breathing 3D environment where code, design, and audio converge. Every interaction feels tactile, every transition has weight and momentum.

---

## COLOR SYSTEM (4–6 Named Tokens)

| Token | Hex | Role |
|-------|-----|------|
| `void` | `#030305` | Deepest background — near-black with subtle blue undertone |
| `void-elev` | `#0a0a12` | Elevated surfaces, cards |
| `glass` | `rgba(14,14,22,0.72)` | Glassmorphism base |
| `glass-strong` | `rgba(18,18,28,0.88)` | Stronger glass for modals |
| `border` | `rgba(255,255,255,0.06)` | Subtle borders |
| `border-hi` | `rgba(255,176,0,0.35)` | **Signature accent — warm amber/gold** |
| `amber` | `#ffb000` | Primary accent — warm, technical, distinctive |
| `amber-dim` | `rgba(255,176,0,0.15)` | Accent backgrounds |
| `cyan` | `#00e5ff` | Secondary — code, links, tech |
| `emerald` | `#00ff88` | Success, live indicators |
| `ink` | `#fafafa` | Primary text |
| `muted` | `#7a7a8a` | Secondary text |
| `mono` | `'JetBrains Mono', ui-monospace` | Code, technical labels |
| `sans` | `'Space Grotesk', -apple-system, sans-serif` | UI, headlines — **variable font** |
| `display` | `'Syne', sans-serif` | Hero, large display — **distinctive, wide** |

**Why Amber/Gold?** Breaks the purple/cyan AI default. Warm amber on deep void feels like solder/oscilloscope traces — technical but human. Only used for *meaningful* interactions (CTAs, focus rings, active states).

---

## TYPOGRAPHY SYSTEM

**Display (Syne):** Wide, geometric, distinctive. Used ONLY for hero name and section titles. Variable weight (400–800).

**UI (Space Grotesk):** Technical, legible, variable. All UI text, body, buttons. Variable weight (300–700).

**Mono (JetBrains Mono):** Code snippets, technical data, timestamps. Ligatures enabled.

**Scale (clamp-based, fluid):**
- Display XL: `clamp(3.5rem, 8vw, 7rem)` — Hero name
- Display L: `clamp(2.5rem, 5vw, 4rem)` — Section titles
- H2: `clamp(1.75rem, 3vw, 2.5rem)`
- H3: `clamp(1.25rem, 2vw, 1.5rem)`
- Body: `clamp(1rem, 1.2vw, 1.125rem)` — 1.6 line-height
- Small: `0.875rem` — Labels, meta
- Micro: `0.75rem` — Mono labels, badges

**Line length:** Max 65ch for body, 45ch for display.

---

## LAYOUT CONCEPT: "Asymmetric Depth"

```
┌─────────────────────────────────────────────────────────────┐
│  [NAV DOCK]                                    [CMD K] 🌐  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│     HERO                                                    │
│  ┌──────────────────┐         ┌──────────────────────┐    │
│  │                  │         │   THREE.JS SCENE     │    │
│  │  TEXT CONTENT    │         │  (Interactive 3D     │    │
│  │  (Left, generous │         │   geometry, particles,│    │
│  │   whitespace)    │         │   shaders)           │    │
│  │                  │         │  Responds to:        │    │
│  │  [CTA Cluster]   │         │  - Mouse parallax    │    │
│  │                  │         │  - Scroll progress   │    │
│  │  [Terminal]      │         │  - Audio (if playing)│    │
│  └──────────────────┘         └──────────────────────┘    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  ABOUT / BENTO — CSS Grid, asymmetric spans                 │
│  ┌─────────────┬─────┐  ┌─────────────────────────────┐   │
│  │   BIO       │STATS│  │   SKILLS MATRIX             │   │
│  │   (span 7)  │(5)  │  │   (span 12, filterable)     │   │
│  └─────────────┴─────┘  └─────────────────────────────┘   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐  │
│  │ PRINCIPLES  │ │  CLOCK      │ │  LIVE METRICS       │  │
│  │  (span 4)   │ │  (span 4)   │ │  (span 4)           │  │
│  └─────────────┘ └─────────────┘ └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  WEBSITES — 3D Carousel in WebGL space                      │
│  Cards float in Z-space, rotate on scroll                   │
├─────────────────────────────────────────────────────────────┤
│  APPS — Two hero cards with live WebGL previews             │
│  DJ Studio: Real audio visualization in Three.js            │
│  Ogra: Interactive calculator with physics-based UI         │
├─────────────────────────────────────────────────────────────┤
│  CONTACT — Minimal, direct                                  │
└─────────────────────────────────────────────────────────────┘
```

**Alignment:** Left-aligned content, generous asymmetric whitespace. Center only for hero 3D scene.

---

## 3D / WEBGL ARCHITECTURE

### Scene 1: Hero — "The Core"
- **Geometry:** Torus knot / custom buffer geometry morphing
- **Shader:** Custom fragment shader — iridescent thin-film interference + subtle noise
- **Particles:** 2000 GPU particles (compute shader or vertex displacement) forming a field around core
- **Interactions:**
  - Mouse: Subtle parallax (rotation + particle attraction)
  - Scroll: Morph geometry, shift colors, particle density
  - Audio: If DJ playing → particles react to frequency bins
- **Performance:** Single render target, instanced particles, 60fps on mobile

### Scene 2: Websites — "Orbit Gallery"
- Projects as textured planes orbiting a central point
- Scroll drives camera path through the orbit
- Click → expand into detail view (smooth transition)

### Scene 3: Apps — "Live Previews"
- DJ Studio: Real Web Audio → Three.js analyzer visualization (not canvas 2D)
- Ogra: Physics-based number input (springs, not instant)

### Post-Processing (Unreal Bloom + Film Grain + Chromatic Aberration)
- Subtle — only on desktop, respects `prefers-reduced-motion`

---

## ANIMATION PHILOSOPHY

**Principles:**
1. **One Hero Motion** — Single orchestrated page-load sequence (staggered, 1.2s total)
2. **Physics-Based** — All transitions use spring physics (stiffness/damping), not easing curves
3. **Scroll as Conductor** — Scroll drives 3D scene progress, reveals, parallax — not just trigger points
4. **Micro-Interactions Everywhere** — Buttons press, cards tilt, inputs breathe, links shimmer
5. **Zero Layout Shift** — All animations use transform/opacity only
6. **Respect Reduced Motion** — Instant snap, no parallax, no auto-play

**Tech:** Vanilla JS + Web Animations API (WAAPI) for DOM, Three.js render loop for 3D. No GSAP dependency.

---

## DISTINCTIVE MOMENTS (The "One Thing")

1. **Hero Load Sequence:** 3D core assembles from particles → text reveals with per-character stagger → scene settles into idle breathing animation

2. **Scroll-Driven 3D Morph:** As you scroll past hero, the core geometry *becomes* the first project card — seamless transition

3. **Audio-Reactive Everything:** If DJ Studio is playing, the entire page subtly pulses (particles, border glows, text shaders)

4. **Command Palette as 3D UI:** Ctrl+K opens a floating 3D command interface, not a flat modal

5. **Cursor as Physics Object:** Custom cursor has mass, inertia, magnetic attraction to interactive elements

---

## TECHNICAL STACK

- **HTML/CSS/JS** — Vanilla, ES modules
- **Three.js (r158+)** via CDN — Core 3D
- **GLSL Shaders** — Custom materials
- **Web Animations API** — DOM animations
- **IntersectionObserver** — Reveal triggers
- **LocalStorage** — Persisted state (lang, photos, audio prefs)
- **GitHub Pages** — Static deploy, no build step

**File Structure:**
```
/index.html          (entry, semantic HTML)
/styles/
  /tokens.css        (CSS custom properties)
  /base.css          (reset, typography, utilities)
  /components.css    (cards, buttons, forms, modals)
  /layout.css        (grid, sections, responsive)
  /animations.css    (keyframes, WAAPI hooks)
/scripts/
  /main.js           (boot, routing, i18n)
  /three/
    /scene-hero.js   (hero 3D core)
    /scene-gallery.js (websites orbit)
    /shaders/        (.glsl files inlined)
  /ui/
    /cursor.js       (physics cursor)
    /palette.js      (cmd+k 3D palette)
    /animations.js   (WAAPI helpers, springs)
    /i18n.js         (AR/EN dictionary)
  /apps/
    /dj-studio.js    (Web Audio + Three.js viz)
    /ogra.js         (physics calculator)
```

---

## ACCESSIBILITY & QUALITY FLOOR

- Semantic HTML5 landmarks
- Full keyboard navigation (Tab, Enter, Esc, Arrows)
- ARIA labels on all interactive 3D elements
- `prefers-reduced-motion` — disables 3D parallax, particles, auto-animations
- `prefers-contrast` — higher contrast mode
- Color contrast AA+ on all text
- Focus visible states (amber ring)
- RTL support with logical properties
- Lazy-load Three.js only when needed
- Service Worker for offline (optional)

---

## REVIEW AGAINST BRIEF

| Requirement | Plan Alignment |
|-------------|----------------|
| Developer/Programmer | Technical aesthetic, code snippets, terminal UI |
| Document projects | 3D gallery + detailed modals |
| Technical/Professional style | Clean, precise, amber accent on void |
| JS/TS + Python stack | Skills matrix shows both |
| 3-5 selected projects | 4 websites + 2 apps hero |
| Smooth animations | Physics-based, 60fps target |
| GitHub Pages | Static, no build |

**Risks to mitigate:**
- Three.js bundle size (~150KB gzipped) — lazy load, code-split
- Mobile GPU performance — reduce particle count, simpler shaders
- Accessibility — 3D must have text equivalents

---

## NEXT STEPS

1. Create file structure
2. Build token system + base styles
3. Implement Three.js hero scene with custom shader
4. Build UI components with WAAPI springs
5. Implement i18n, cmd palette, cursor
6. Build DJ Studio (Web Audio + Three.js viz)
7. Build Ogra (physics inputs)
8. Polish, test, deploy