# Mix Portfolio v2 — Complete Project Documentation

**Mohamed Hasan Bekhit (Mix · ميكس)** — Software Designer & Creative Developer  
Alexandria, Egypt | +20 102 760 7988 | [WhatsApp](https://wa.me/201027607988) | [Facebook](https://www.facebook.com/mohamed.hasan.Bekhit/) | [Instagram](https://www.instagram.com/mixx____official)

---

## 📁 Project Structure

```
mix-portfolio/
├── index.html                           # Main entry point
├── styles/
│   ├── tokens.css                       # Design tokens (colors, spacing, typography)
│   ├── base.css                         # Reset, typography, utilities
│   ├── components.css                   # Buttons, cards, forms, modals
│   ├── layout.css                       # Section layouts, responsive grids
│   └── animations.css                   # Keyframes, page transitions
├── scripts/
│   ├── main.js                          # Main entry point (ES Module)
│   ├── i18n.js                          # AR/EN translation system
│   ├── animations.js                    # WAAPI helpers, spring physics
│   ├── cursor.js                        # Physics-based custom cursor
│   ├── three/
│   │   ├── hero-scene.js                # Hero 3D scene (Three.js + shaders)
│   │   └── gallery-scene.js             # Websites orbit gallery
│   ├── apps/
│   │   ├── dj-studio.js                 # DJ Studio: Web Audio API + Three.js viz
│   │   └── ogra.js                      # Ogra calculator with spring inputs
│   └── ui/
│       └── palette.js                   # Command Palette (Ctrl+K)
├── DESIGN_PLAN.md                       # Full design documentation
├── DEPLOY.md                            # GitHub Pages deployment guide
└── MIX_PORTFOLIO_COMPLETE.md            # This file
```

---

## ✨ Features Overview

| Feature | Description | Tech |
|---------|-------------|------|
| **Hero 3D Scene** | Torus Knot with custom iridescent shader + 1500 particle field, mouse & scroll reactive | Three.js, GLSL |
| **Gallery 3D** | Project cards orbiting in 3D space, camera follows scroll progress | Three.js |
| **DJ Studio** | Real-time beat synthesis (Kick/Snare/Synth/Laser), BPM control, 8D spatial audio, Three.js EQ visualization | Web Audio API, Three.js |
| **Ogra Calculator** | Egyptian transit fare calculator with spring-animated number inputs | Vanilla JS, CSS animations |
| **Bilingual AR/EN** | Full RTL/LTR support, dynamic language switching | CSS logical properties |
| **Command Palette** | `Ctrl+K` for navigation, language toggle, DJ controls, WhatsApp copy, Lightbox | WAAPI, Keyboard nav |
| **Custom Cursor** | Physics-based with magnetic attraction to interactive elements (desktop only) | Vanilla JS |
| **Lightbox** | Fullscreen photo viewer with keyboard navigation | Vanilla JS |
| **WhatsApp Composer** | Preset templates, copy number, direct send | Vanilla JS |
| **Scroll Progress** | Top progress bar + bottom floating dock | CSS + IntersectionObserver |
| **Preloader** | Animated rings + 3D cube + progress bar | CSS animations |
| **Accessibility** | Reduced motion, high contrast, semantic HTML, ARIA, focus visible | WCAG AA+ |

---

## 🎨 Design System (tokens.css)

```css
:root {
  /* Colors */
  --void: #030305;                    /* Deep background */
  --void-elev: #0a0a12;               /* Elevated surfaces */
  --glass: rgba(14, 14, 22, 0.72);    /* Glassmorphism base */
  --border: rgba(255, 255, 255, 0.06);
  --border-hi: rgba(255, 176, 0, 0.35);  /* Amber accent border */
  
  --amber: #ffb000;                   /* Primary accent - warm gold */
  --amber-dim: rgba(255, 176, 0, 0.15);
  --cyan: #00e5ff;                    /* Secondary - tech cyan */
  --emerald: #00ff88;                 /* Success/live */
  
  --ink: #fafafa;                     /* Primary text */
  --muted: #7a7a8a;                   /* Secondary text */
  
  /* Typography */
  --font-display: 'Syne', sans-serif;       /* Hero, titles */
  --font-ui: 'Space Grotesk', sans-serif;   /* UI, body */
  --font-mono: 'JetBrains Mono', monospace; /* Code, data */
  
  /* Fluid type scale */
  --text-display-xl: clamp(3.5rem, 8vw, 7rem);
  --text-display-l: clamp(2.5rem, 5vw, 4rem);
  --text-body: clamp(1rem, 1.2vw, 1.125rem);
  
  /* Spacing */
  --space-1: 0.25rem;  --space-2: 0.5rem;
  --space-3: 0.75rem;  --space-4: 1rem;
  --space-5: 1.25rem;  --space-6: 1.5rem;
  --space-8: 2rem;     --space-10: 2.5rem;
  
  /* Motion */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-smooth: cubic-bezier(0.22, 1, 0.36, 1);
  --duration-base: 250ms;
  --duration-slow: 400ms;
  
  /* Z-index layers */
  --z-canvas: 0;
  --z-content: 1;
  --z-nav: 100;
  --z-cursor: 200;
  --z-toast: 300;
  --z-modal: 400;
  --z-preloader: 500;
}
```

---

## 📱 Sections Breakdown

### 1. Hero Section (`#hero`)
- **Left**: Typographic hero with kinetic word reveal, role, bio, CTA cluster, terminal strip
- **Right**: Three.js canvas with Torus Knot + particle field + scroll-driven morph
- **Meta strip**: Live counters (Projects, Apps, Years, Stack) with count-up animation

### 2. About / Bento (`#about`)
Asymmetric CSS Grid (12-column on desktop):
- **Bio Card** (span 7): Profile + code snippet
- **Clock Card** (span 5): Live Alexandria EET clock + 3 stat tiles
- **Principles Card** (span 4): 4 engineering principles
- **Skills Matrix** (span 12): Filterable pills (All / Web & UI / Apps & Audio / Systems)

### 3. Websites Showcase (`#websites`)
- **Primary**: Three.js orbit gallery — cards float in 3D, scroll drives camera path
- **Fallback**: CSS grid with browser-framed cards (for reduced motion/no WebGL)

### 4. Apps Showcase (`#apps`)
Two hero cards:
- **Mix DJ Studio**: Live Web Audio synthesis + Three.js visualizer + EQ bars + FX pads + BPM slider + 8D toggle
- **Mix Ogra**: Physics-based fare calculator with spring inputs

### 5. Contact (`#contact`)
- **WhatsApp Composer**: 3 presets (Web / Mobile / Apps), editable textarea, copy number, send buttons
- **Social Links**: Facebook, Instagram, WhatsApp with hover transitions

---

## ⌨️ Command Palette (Ctrl+K)

| Command | Key | Action |
|---------|-----|--------|
| Go to Hero | H | Scroll to hero |
| Go to About | A | Scroll to about |
| Go to Websites | W | Scroll to websites |
| Go to Apps | P | Scroll to apps |
| Go to Contact | C | Scroll to contact |
| Toggle Language | L | Switch AR/EN |
| Toggle DJ Beat | D | Play/pause beat |
| Toggle 8D Audio | 8D | Enable/disable spatial audio |
| Open Lightbox | G | Fullscreen photo viewer |
| Copy WhatsApp | WA | Copy phone to clipboard |
| DJ Studio APK | ↗ | Open APKPure |
| Ogra APK | ↗ | Open APKPure |

---

## 🎵 DJ Studio Technical Details

### Audio Engine (`scripts/apps/dj-studio.js`)
```javascript
// Synthesis types
- Kick: Sine 145Hz → 42Hz exponential ramp (0.14s)
- Snare: White noise + highpass 1100Hz (0.13s)
- Synth: Sawtooth at musical notes (C4, Eb4, G4, Bb4, C5)
- Laser: Triangle 980Hz → 110Hz exponential (0.35s)

// 8D Spatial Audio
- StereoPannerNode: sin(phase) panning
- BiquadFilter (lowpass): 4200Hz ± 3200Hz modulation

// Beat Sequencer
- 16th note grid at current BPM
- Kick on 1, 5; Snare on 3, 7; Synth on off-beats

// Three.js Visualizer
- Shader: Circular waveform with bass rings, mid waves, treble noise
- Uniforms: uBass, uMid, uTreble from AnalyserNode
- 8D mode rotates UV coordinates
```

### EQ Visualization
- 16 bars, spring-animated (0.3 damping)
- Spike on trigger, exponential decay
- Colors: Cyan → Amber gradient

---

## 🧮 Ogra Calculator (`scripts/apps/ogra.js`)

```javascript
// Inputs (with wheel support on focus)
- Seats: 1–50 (integer)
- Fare: 0.5+ EGP (step 0.5)
- Paid: 0+ EGP (step 1)

// Outputs (animated count-up)
- Total = Seats × Fare
- Change = Paid − Total (red if negative, emerald if positive)

// Spring animation on input change
- CSS keyframe: countUp 0.4s ease-spring
```

---

## 🌐 Internationalization (`scripts/i18n.js`)

```javascript
// Supported languages
const I18N = {
  en: { /* 100+ keys */ },
  ar: { /* 100+ keys */ }
};

// Features
- Auto-detect from navigator.language
- Persist in localStorage (mix_lang)
- Dynamic DOM update via [data-i18n] attributes
- RTL/LTR via document.dir
- Font switching: Cairo (AR) / Space Grotesk (EN)
- Hero title per-word reconstruction
```

---

## 🖱️ Custom Cursor (`scripts/cursor.js`)

```javascript
// Desktop only (fine pointer + hover)
- Dot: 10px, mix-blend-mode: difference
- Ring: 40px, amber border, spring follow (0.2 lerp)

// Magnetic attraction
- Activates within 80% of element bounds
- Force proportional to distance
- Smooth lerp to target

// States
- Default: small dot + ring
- Hover interactive: expanded dot (40px) + amber fill + larger ring
- Click: scale 0.9 press feedback
```

---

## 🎬 Animations System (`scripts/animations.js`)

```javascript
// Spring physics for WAAPI
const SPRING_PRESETS = {
  gentle: { stiffness: 120, damping: 18 },
  smooth: { stiffness: 180, damping: 22 },  // default
  snappy: { stiffness: 280, damping: 26 },
  bouncy: { stiffness: 350, damping: 20 },
  ui: { stiffness: 200, damping: 24 }
};

// Helpers
- stagger(elements, keyframes, { staggerMs: 60 })
- fadeSlideUp(elements, options)
- countUp(element, target, { duration: 1200 })
- springValue(from, to, config) // for custom loops

// IntersectionObserver reveal
- Threshold: 0.12, rootMargin: '0px 0px -10% 0px'
- Adds .is-visible class, triggers stagger for .stagger-children
```

---

## 🧩 Three.js Scenes

### Hero Scene (`scripts/three/hero-scene.js`)
- **Geometry**: TorusKnotGeometry(1, 0.35, 180, 24, 3, 4)
- **Custom Shaders**:
  - Vertex: Simplex 3D noise displacement + mouse influence + idle rotation
  - Fragment: Thin-film interference iridescence + Fresnel + vignette
- **Particles**: 1500 (desktop) / 800 (mobile) BufferGeometry points
- **Atmosphere**: Outer ring with pulsing shader
- **Scroll sync**: Morph factor, camera position, color shift

### Gallery Scene (`scripts/three/gallery-scene.js`)
- **Cards**: PlaneGeometry with ShaderMaterial (texture + hover glow)
- **Orbit**: Cards positioned on circle, scroll rotates entire formation
- **Camera**: Orbital path with vertical oscillation
- **Billboard**: Cards always face camera
- **Raycasting**: Hover highlight + click → detail modal
- **Atmosphere**: 800 slow-drifting particles

---

## ♿ Accessibility Checklist

- [x] Semantic HTML5 landmarks (`header`, `main`, `section`, `footer`, `nav`)
- [x] ARIA labels on all interactive 3D elements
- [x] `prefers-reduced-motion`: Disables 3D parallax, particles, auto-animations
- [x] `prefers-contrast: more`: Higher border contrast, opaque text
- [x] Color contrast AA+ on all text (WCAG 2.1)
- [x] Focus visible: Amber ring (2px, offset 2px)
- [x] Full keyboard navigation (Tab, Enter, Esc, Arrows in palette/lightbox)
- [x] RTL support with logical properties (margin-inline, padding-inline)
- [x] Lazy-load Three.js only when needed
- [x] Alt text on all images, aria-hidden on decorative elements

---

## 🚀 Deployment (DEPLOY.md)

```bash
# 1. Initialize repo
git init
git add .
git commit -m "Mix Portfolio v2 - Next-gen 3D portfolio"

# 2. Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/mix-portfolio.git
git branch -M main
git push -u origin main

# 3. Enable GitHub Pages
# Settings > Pages > Source: Deploy from branch > main > / (root) > Save

# Live at: https://YOUR_USERNAME.github.io/mix-portfolio/
```

**Requirements**: Modern browser with ES Modules, WebGL2, Web Audio API  
**No build step** — pure vanilla ES Modules via importmap  
**CDN**: Three.js via jsDelivr (importmap in index.html)

---

## 🔧 Customization Guide

### Change Colors (`styles/tokens.css`)
```css
:root {
  --amber: #your-color;    /* Primary */
  --cyan: #your-color;     /* Secondary */
  --emerald: #your-color;  /* Success */
  --void: #your-color;     /* Background */
}
```

### Add/Edit Projects (`scripts/main.js`)
```javascript
const WEBSITES_DATA = [
  { 
    id: 'my-project', 
    title: 'My Project', 
    color: '#ffb000', 
    url: 'https://...', 
    descEn: 'English description',
    descAr: 'الوصف بالعربي',
    tags: ['React', 'TypeScript', 'UI/UX']
  }
  // ... more projects
];
```

### Edit Skills (`scripts/main.js`)
```javascript
const SKILLS = [
  { name: 'New Skill', cat: 'web' },    // or 'mobile', 'sys'
  // Categories: web, mobile, sys
];
```

### Modify Lightbox Images
Replace `storyImages` array in `initLightbox()` (main.js) with your photos:
```javascript
const storyImages = [
  { src: 'path/to/photo.jpg', captionEn: 'Title', captionAr: 'العنوان' },
  // ...
];
```

---

## 📦 File Sizes (Estimated)

| File | Size (gzipped) |
|------|----------------|
| index.html | ~8 KB |
| styles/*.css (combined) | ~12 KB |
| scripts/main.js + modules | ~25 KB |
| Three.js (CDN) | ~150 KB |
| Fonts (Google Fonts) | ~40 KB |
| **Total** | **~235 KB** |

---

## 🐛 Known Limitations

1. **Three.js CDN dependency** — Requires internet for first load (cached after)
2. **Web Audio API** — Requires user gesture to unlock (play button handles this)
3. **Mobile WebGL** — Particle count reduced to 800, simpler shaders
4. **No CMS** — Content edits require code changes
5. **Lightbox images** — Currently generates placeholder art; replace with real photos

---

## 📄 License & Credits

**Author**: Mohamed Hasan Bekhit (Mix)  
**Fonts**: Syne, Space Grotesk, JetBrains Mono (Google Fonts, SIL OFL)  
**Three.js**: MIT License (via CDN)  
**Icons**: Inline SVG (custom)  
**Inspiration**: Apple-style minimalism, cyberpunk aesthetics, oscilloscope traces

---

## 🔗 Quick Links

- **Live Demo**: https://YOUR_USERNAME.github.io/mix-portfolio/ (after deploy)
- **GitHub Repo**: https://github.com/YOUR_USERNAME/mix-portfolio
- **WhatsApp**: https://wa.me/201027607988
- **Facebook**: https://www.facebook.com/mohamed.hasan.Bekhit/
- **Instagram**: https://www.instagram.com/mixx____official

---

*Generated: 2026-12-17 | Portfolio v2.0 | Built with vanilla HTML/CSS/JS + Three.js*