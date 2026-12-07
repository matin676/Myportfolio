# Matin Imam - Interactive 3D Developer Portfolio

A tactile, interactive 3D creative developer portfolio for **Matin Imam** (Software & Creative Developer), built with **React**, **Vite**, **Three.js**, **custom GLSL shaders**, **GSAP (`ScrollTrigger`)**, and **Lenis** smooth scroll.

---

## Visual & Interactive Highlights

- **Sunlit Editorial Palette & Light/Dark Modes:** Defaults to a warm studio Light Mode (`#F7F5F0` cream, `#18181B` charcoal ink, `#FF5A36` terracotta, `#2563EB` cobalt, `#F59E0B` ochre, `#10B981` sage) with a smooth, persistent Dark Mode toggle (`#121214` charcoal & `#F5F2EB` alabaster) synchronized to the WebGL shaders via `uThemeMix`.
- **Scroll-Driven GLSL Color Mixing:** Full-screen background shader (`colorMix.vert` / `colorMix.frag`) blending gouache-inspired pigment washes using simplex noise, domain-warped FBM, metaballs, `uScrollProgress`, `uScrollVelocity`, and pointer ripple uniforms.
- **Scroll-Driven Fracture & Reassembly:** Five custom procedural ceramic monoliths (`ArchitectureScene.js`) plus an interactive `404` sculpture fracture into rotating shards via `fracture.vert` / `fracture.frag` on section transitions and scroll velocity spikes.
- **Translucent Sea-Glass Sphere Physics:** `InstancedMesh` translucent spheres (`BallPhysicsSystem.js`, `ball.vert` / `ball.frag`) with stratified spacing, smooth pointer/touch steering, tap-to-burst spawning, squash-and-stretch deformation, and collisions with 3D sculptures and section headers.
- **Interactive Case-Study Drawer:** Slide-over modal (`CaseStudyDrawer.jsx`) with `Escape` and backdrop dismissal, focus trapping, and background scroll locking for inspecting architecture and highlights across all featured projects.
- **Smart Auto-FPS Lite Mode & WebGL Resilience:** Monitors rolling frame times to automatically enable **Lite Mode** below ~40fps (or via `prefers-reduced-motion` / low core count), pauses rendering in hidden tabs, handles `webglcontextlost` / `webglcontextrestored`, and includes a dedicated `WebGLErrorBoundary` with retry recovery.
- **Custom 404 Studio Route:** Catch-all route rendering `NotFoundPage.jsx` alongside an interactive 3D `404` block, quick navigation back to studio sections, and Netlify SPA fallback configuration (`netlify.toml` & `public/_redirects`).

---

## Tech Stack

- **UI & Routing:** React 19, Vite 6, custom SVG UI overlays
- **3D & Shaders:** Three.js (`InstancedMesh`, procedural `CanvasTexture`, `ShaderMaterial`), custom GLSL (`.vert` / `.frag`)
- **Motion & Scroll:** GSAP (`ScrollTrigger`), Lenis smooth inertia scroll

---

## Project Structure

```text
├── public/
│   ├── _headers              # Security & immutable asset caching headers
│   ├── _redirects            # Netlify SPA fallback rule
│   ├── favicon.svg           # Studio monogram favicon
│   ├── og-image.png          # 1200x630 Open Graph preview image
│   ├── robots.txt
│   ├── site.webmanifest
│   └── sitemap.xml
├── src/
│   ├── components/
│   │   ├── CaseStudyDrawer.jsx
│   │   ├── CustomCursor.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── ExperienceSection.jsx
│   │   ├── FooterSection.jsx
│   │   ├── HeroSection.jsx
│   │   ├── MagneticButton.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── ProjectsSection.jsx
│   │   ├── ScrollProgressHUD.jsx
│   │   ├── SkillsEducationSection.jsx
│   │   └── WebGLStage.jsx
│   ├── data/
│   │   └── portfolioData.js  # Profile, TCS experience, projects, skills & education
│   ├── shaders/
│   │   ├── ball.frag / ball.vert
│   │   ├── colorMix.frag / colorMix.vert
│   │   └── fracture.frag / fracture.vert
│   ├── styles/
│   │   └── global.css
│   ├── utils/
│   │   ├── clipboard.js      # Async Clipboard API + textarea execCommand fallback
│   │   └── scrollController.js
│   ├── webgl/
│   │   ├── ArchitectureScene.js
│   │   ├── BallPhysicsSystem.js
│   │   ├── ProceduralTextures.js
│   │   └── WebGLManager.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── netlify.toml
├── package.json
└── vite.config.js
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build production bundle to dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Deployment

Configured out of the box for **Netlify** (`netlify.toml`, `public/_redirects`, `public/_headers`):

- **Build command:** `npm run build`
- **Publish directory:** `dist`
