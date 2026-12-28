# Danial Niazi — Independent web developer

A clean, premium single-page website for Danial Niazi. Bone paper, deep forest green, oxblood accents, Newsreader headlines with Archivo body text, and a refined 3D laptop-and-phone centerpiece showing a client website on screen.

Everything is plain HTML, CSS, and JavaScript, laid out flat at the repository root. There is no build step, no server-side code, and no CDN dependency. Upload the flat files to any static host, including GitHub Pages.

## Preview locally

From the repository root:

```bash
python3 -m http.server 4891
```

Open <http://127.0.0.1:4891/>.

Use a local server rather than opening `index.html` directly from disk: the 3D scene is an ES module, and browsers block module imports over `file://`.

## Deploying to GitHub Pages

1. Publish the flat files at the repository root to the branch and folder GitHub Pages serves (usually the repository root).
2. Keep all files in the same folder. Every reference is a flat relative path (`styles.css`, `main.js`, `three.module.min.js`, `newsreader-roman-latin.woff2`, `device-fallback.jpg`, and so on), so the site works at a domain root or under a repository subpath.
3. No build command is needed. The included `package.json` only marks the folder as ES modules for local tooling; it is not required at runtime.

## Contact email

The contact email is **danialkhanez@gmail.com**. It is set in one place, in `index.html` inside the contact section:

```html
<!-- CONTACT EMAIL: single source of truth. The form, copy button, and brief-ready panel read this link. -->
<a class="contact-email" href="mailto:danialkhanez@gmail.com" data-contact-email>danialkhanez@gmail.com</a>
```

To change it later, update both the `href` and the link text. The contact form, the copy-address button, the brief-ready panel, and the footer email link all read this one link, so there is nowhere else to edit.

## Offer

- **Basic — $100 one-time:** a clean one-page website (hero, services, contact), mobile-friendly, delivered as ready-to-publish files, 1 revision round, ready in about 3 days.
- **Standard — $250 one-time:** up to 5 pages, custom design, contact form, on-page SEO setup, 2 revision rounds, ready in about 1 week.
- **Premium — $500 one-time:** up to 10 pages or a store/booking site, an interactive 3D feature, conversion-focused copy, analytics setup, 3 revision rounds, ready in about 2 weeks.
- **Terms:** 50% upfront and 50% at handover, fixed quotes, no hidden fees, no monthly fees.

Danial does not host or maintain client websites. Every project is handed over as complete, ready-to-publish files the client owns outright and can publish on any host they choose.

## Flat file list (20 files)

| File | Purpose |
| --- | --- |
| `index.html` | All page content, semantic sections, inline SVG icons, and the single contact email link. |
| `styles.css` | The full design system: bone/forest/oxblood palette, typography, layout, responsive rules, reduced-motion rules. |
| `fonts.css` | Self-hosted `@font-face` declarations for Newsreader and Archivo. |
| `main.js` | Navigation, scroll-driven process state, 3D scene setup, form validation, and email-draft preparation. |
| `scene.js` | Three.js scene builder: laptop, phone, arch, plinth, lighting, shadows, canvas-drawn website screens, and stage crossfades. |
| `three.module.min.js` | Vendored Three.js r170 (MIT). No CDN is used. |
| `newsreader-roman-latin.woff2`, `newsreader-italic-latin.woff2` | Newsreader variable font, roman and italic. |
| `archivo-roman-latin.woff2` | Archivo variable font, roman. |
| `client-interior.jpg` | The interior photograph shown on the laptop and phone screens in the 3D scene. |
| `work-joinery.jpg`, `work-dental.jpg`, `work-coffee.jpg` | Photographs for the three representative project briefs. |
| `studio-wireframes.jpg` | Photograph in the About section. |
| `device-fallback.jpg` | Static render of the 3D scene, shown while WebGL loads and whenever WebGL is unavailable. |
| `og-image.png` | 1200 × 630 social share image. |
| `favicon.svg` | Favicon. |
| `LICENSE.md` | Font, photography, and Three.js license notes. |
| `package.json` | Marks the folder as ES modules for local tooling; not required at runtime. |
| `README.md` | This file. |

## The 3D work

`scene.js` builds the hero and process scenes from Three.js primitives:

- A rounded, anodized-forest laptop with a canvas-drawn keyboard, trackpad, hinge, bezel, screen, and a subtle glass reflection.
- A smaller phone standing beside it, showing the mobile version of the same site.
- A matte forest arch and a low dark plinth, lit with a key light, cool fill, and warm rim light.
- The website on the laptop screen is drawn to a canvas texture: a full-bleed interior photograph, a serif headline, navigation, a call to action, and a small status card. The phone shows the mobile layout.

The hero scene shows the finished site with the handover card. The process scene is initialized when it approaches the viewport and crossfades the laptop screen through five states as you scroll: wireframe, structure and copy, polished design, integrations and tracking, and handover. The phone stays on the finished mobile site.

- **Reduced motion:** the hero renders a single static frame, the process scene shows the final stage, and all process steps are visible.
- **No WebGL:** both panels show `device-fallback.jpg`, and the process steps remain fully readable.
- **No external requests:** fonts, Three.js, photographs, and the fallback image are all local.

## Representative briefs

The three projects in the Work section are representative briefs, not claims about named clients. The section says so plainly and invites requests for real client references and results. Replace the titles, copy, and photographs with real case studies as they become available.

## Photography sources

All photographs are from Pexels and are used under the [Pexels license](https://www.pexels.com/license/) (free to use, no attribution required):

- `client-interior.jpg` — Pexels photo 1571460
- `work-joinery.jpg` — Pexels photo 1643383
- `work-dental.jpg` — Pexels photo 3845983
- `work-coffee.jpg` — Pexels photo 1002740
- `studio-wireframes.jpg` — Pexels photo 196644

## Verification

Tested from the local server at 1440 × 900 and 390 × 844:

- Zero console errors, page errors, failed requests, and external requests.
- Hero and process 3D scenes render; all five process stages map to the correct scroll step.
- Form validation, plan preselection, brief preview, copy buttons, and the `mailto:danialkhanez@gmail.com` draft all work.
- Mobile menu opens and closes; no horizontal overflow at 390 px.
- Reduced-motion and no-WebGL fallbacks render with a clean console.
- axe-core: 0 violations. html-validate: 0 errors.
