# Deploy to GitHub Pages

## Quick Deploy

```bash
# 1. Initialize git (if not already)
git init

# 2. Add all files
git add .

# 3. Commit
git commit -m "Mix Portfolio v2 - Next-gen 3D portfolio"

# 4. Create GitHub repo and push
# Go to github.com and create a new repository named: mix-portfolio
# Then run:
git remote add origin https://github.com/YOUR_USERNAME/mix-portfolio.git
git branch -M main
git push -u origin main

# 5. Enable GitHub Pages
# Go to Settings > Pages > Source: Deploy from a branch > main > / (root) > Save

# Your site will be live at: https://YOUR_USERNAME.github.io/mix-portfolio/
```

## File Structure for GitHub Pages

```
mix-portfolio/
├── index.html                    # Entry point
├── styles/
│   ├── tokens.css               # Design tokens (colors, spacing, typography)
│   ├── base.css                 # Reset, typography, utilities
│   ├── components.css           # Buttons, cards, forms, modals
│   ├── layout.css               # Section layouts, responsive grids
│   └── animations.css           # Keyframes, page transitions
├── scripts/
│   ├── main.js                  # Main entry point (ES Module)
│   ├── i18n.js                  # AR/EN translation system
│   ├── animations.js            # WAAPI helpers, spring physics
│   ├── cursor.js                # Physics-based custom cursor
│   ├── three/
│   │   ├── hero-scene.js        # Hero 3D scene (Three.js + shaders)
│   │   └── gallery-scene.js     # Websites orbit gallery
│   ├── apps/
│   │   ├── dj-studio.js         # DJ Studio Web Audio + Three.js viz
│   │   └── ogra.js              # Ogra calculator with spring inputs
│   └── ui/
│       └── palette.js           # Ctrl+K command palette
└── README.md
```

## Requirements

- **Modern browser** with ES Modules, WebGL2, Web Audio API support
- **No build step required** - pure vanilla ES Modules
- **GitHub Pages** serves static files directly

## Browser Support

- Chrome 89+, Firefox 87+, Safari 15+, Edge 89+
- Requires: ES Modules, WebGL2, Web Audio API, IntersectionObserver
- Graceful fallback: Reduced motion, no WebGL → CSS animations only

## Performance Notes

- Three.js loaded via CDN (importmap) - ~150KB gzipped
- Shaders compiled on first load
- Particles: 1500 (desktop) / 800 (mobile) - adjustable in hero-scene.js
- All animations use `transform`/`opacity` only (GPU accelerated)
- Respects `prefers-reduced-motion` - disables all 3D motion

## Customization

### Colors (styles/tokens.css)
```css
:root {
  --amber: #ffb000;        /* Primary accent */
  --cyan: #00e5ff;         /* Secondary accent */
  --emerald: #00ff88;      /* Success/live */
  --void: #030305;         /* Background */
}
```

### Content (scripts/main.js)
- `WEBSITES_DATA` - Portfolio projects
- `SKILLS` - Skill matrix categories
- `storyImages` - Lightbox photos

### Three.js Scenes
- `hero-scene.js` - Torus knot + particle field + custom shaders
- `gallery-scene.js` - Orbiting cards with placeholder textures

## Troubleshooting

### "Failed to resolve module specifier"
- Ensure GitHub Pages serves files with correct MIME types
- Check that importmap URLs are accessible
- Verify file paths match exactly (case-sensitive on Linux)

### Three.js not loading
- Check browser console for CORS errors
- Three.js CDN must be accessible (jsdelivr.net)
- WebGL2 must be supported

### Animations not smooth
- Reduce particle count in `hero-scene.js` and `gallery-scene.js`
- Check `prefers-reduced-motion` isn't enabled
- Ensure GPU acceleration is working (Chrome: `chrome://gpu`)

### Arabic RTL issues
- All layout uses logical properties (margin-inline, padding-inline)
- Font loading: Cairo for Arabic, Space Grotesk for Latin
- Test with `dir="rtl"` on html element

## Analytics (Optional)

Add to `<head>` in index.html:
```html
<!-- Plausible Analytics (privacy-friendly) -->
<script defer data-domain="yourdomain.com" src="https://plausible.io/js/script.js"></script>

<!-- Or Google Analytics -->
<!-- <script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script> -->
```

## Custom Domain

1. Add `CNAME` file to root: `portfolio.yourdomain.com`
2. Configure DNS: CNAME → `yourusername.github.io`
3. Enable "Enforce HTTPS" in GitHub Pages settings