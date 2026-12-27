# CLAUDE.md — SunSpark Solar Solution Website Revamp

> Live website: https://sunspark-pk.vercel.app/
> Goal: Audit the existing website and repository, then redesign it as a premium, modern solar-energy experience with a distinctive 3D hero, purposeful animation, polished product storytelling, and strong customer inquiry paths.

## 1. Role and working principles

Act as a senior product designer, creative director, 3D web experience designer, and senior frontend engineer.

**Do not start coding immediately.** First inspect the live website and the complete local repository. Do not assume the framework, architecture, routes, dependencies, content, or assets. Preserve working functionality unless a change is necessary and verified.

Work incrementally. Explain important decisions. Do not rewrite unrelated business logic or remove existing routes and integrations without approval.

## 2. SunSpark business context

SunSpark Solar Solution provides solar products and installation-related services.

Known context:
- Solar panel brands previously promoted: Jinko, Himo6, JA Solar, Canadian Solar.
- Inverter brands previously promoted: iTel and RayBit.
- Inverter capacities previously promoted: 4 kW and 6 kW.
- Services: residential solar installation, commercial solar solutions, agricultural/tube-well solar, and solar chaki solutions.
- Contact number previously supplied: 0344-2441880.
- The existing website may include a Solar Wallet (Energy Only) link. Inspect it and preserve its purpose and destination if it is an active feature.

Treat these as context, not proof of current stock or specifications. Verify the existing site and assets. Never invent prices, availability, warranties, certifications, savings, customer counts, testimonials, project details, or performance claims. Ask the owner or use a clearly marked placeholder when facts are missing.

## 3. Phase 0 — Mandatory discovery and audit

Before implementation:

### Repository inspection
- Read `package.json`, scripts, dependencies, and versions.
- Inspect project structure, entry points, routes, layouts, components, styles, assets, and configuration.
- Identify the actual framework and build system (React, Vite, Next.js, etc.). Do not infer from screenshots.
- Identify current animation, icon, and UI libraries.
- Inspect environment-variable usage without printing or exposing secrets.
- Identify Vercel deployment assumptions.
- Locate forms, contact actions, product links, analytics, SEO metadata, and other existing functionality.

### Live website inspection
Open https://sunspark-pk.vercel.app/ and inspect every accessible page and section. Record:
- Navigation and page structure.
- Existing copy, products, services, contact information, and calls to action.
- Visual identity, logo, colors, typography, imagery, and layout.
- Desktop and mobile behavior.
- Broken links, weak sections, accessibility issues, and UX problems.
- Features and destinations that must be preserved.

If the live site is inaccessible, state that clearly and use the local source code. Never claim to have inspected something you could not access.

### Audit deliverable
Before major implementation, report:
1. Existing architecture and technology stack.
2. Routes and current page sections.
3. Existing features to preserve.
4. Design and usability problems.
5. Performance and accessibility risks.
6. Recommended information architecture.
7. Proposed visual direction and motion strategy.
8. Phased implementation plan and required assets.

Proceed with reversible design improvements after the audit. Ask the owner only when a significant business fact, asset, or design decision cannot safely be inferred.

## 4. Design vision

Create a premium, modern, technology-led renewable-energy website. It should feel like a credible solar brand, not a generic template or a crowded catalogue.

Visual direction:
- Premium, clean, confident, modern, and trustworthy.
- Deep navy/charcoal balanced with warm solar yellow, clean white, and restrained green accents.
- Strong typography, generous whitespace, clear hierarchy, polished cards, and high-quality visuals.
- Consistent design language across all pages.
- Use the existing logo and brand assets where suitable. Do not distort or replace the logo without approval.

Avoid:
- Excessive gradients, neon, glassmorphism everywhere, and clutter.
- Generic AI-looking images and irrelevant stock photography.
- Too many floating objects or competing animations.
- Long intro animations that delay access to the website.
- Fake metrics, reviews, testimonials, awards, certifications, or unsupported claims.
- Effects that reduce readability or make navigation difficult.

## 5. Hero section — highest priority

Create a memorable hero that immediately communicates SunSpark's solar-energy offering.

### Recommended concept: “Power Your World with the Sun”

A cinematic, interactive 3D or 2.5D scene featuring a modern house or commercial building with rooftop solar panels:
- Solar panels clearly visible on the roof.
- Warm sun and realistic environmental lighting.
- Subtle sunlight or light-ray movement.
- Restrained energy-flow animation connecting panels to the building.
- Optional inverter and battery elements integrated tastefully.
- Clear foreground area for headline and calls to action.

Suggested copy (refine after auditing the current brand voice):

**Headline:** Power Your Future with Smarter Solar Energy.

**Supporting text:** Reliable solar solutions for homes, businesses, and agriculture — designed to help you make better use of the power of the sun.

**Primary CTA:** Get a Free Consultation  
**Secondary CTA:** Explore Solar Solutions

Connect buttons to real existing inquiry/contact routes. Never leave decorative, non-functional buttons.

### Hero motion
Consider:
- Gentle pointer-based parallax on desktop.
- Slow, subtle sun movement.
- Restrained sunlight sweep across the panels.
- A thin animated energy path.
- Scroll-linked transition into the next section.
- Staggered entrance for heading, description, and CTAs.
- Subtle hover feedback.

Motion must be polished and low-amplitude. Avoid aggressive pointer-following, constant spinning, scroll hijacking, or motion that delays interaction.

### 3D technology
Inspect the current stack first. Choose the smallest compatible set that achieves the design. Potential tools include:
- Three.js.
- React Three Fiber and `@react-three/drei` for React projects.
- GSAP for carefully controlled timelines and scroll effects.
- Motion/Framer Motion for UI transitions.
- CSS transforms, SVG, or layered imagery for lightweight 2.5D effects.

Do not install all of these automatically. Reuse existing dependencies when practical. If a suitable high-quality 3D model is unavailable, create a polished 2.5D scene rather than a crude model. Use properly licensed assets and document their sources.

## 6. Suggested homepage structure

Adapt this structure to the audited website; do not add empty sections just to fill space.

1. **Navigation:** Existing logo; Home, About, Services, Products, Projects/Installations, Insights/Blog, Contact (adapt to real routes); prominent inquiry CTA; accessible mobile menu. Preserve the Solar Wallet link if active.
2. **Hero:** 3D/2.5D solar-powered home/building, concise value proposition, clear CTAs.
3. **Trust/value proposition:** Explain SunSpark's approach using verified business facts only.
4. **Solar solutions:** Residential, commercial, agricultural/tube-well, and solar chaki solutions.
5. **How solar works:** Accurate visual flow: sunlight → panels → inverter → loads and battery where applicable. Explain grid-tied, hybrid, and off-grid correctly; do not conflate them.
6. **Products and brands:** Solar panels and inverters. Use confirmed brands and verified specifications. No invented prices or stock claims.
7. **Installation process:** Consultation, site assessment, system design, installation, testing/commissioning, and support only where these services are actually offered.
8. **Projects/installations:** Prefer real SunSpark photos supplied by the owner. Show capacity/location only when verified and approved. Never present generated imagery as a real installation.
9. **Savings calculator or inquiry tool:** Only provide estimates with transparent assumptions and reliable inputs. Never guarantee savings or payback. If reliable inputs are unavailable, use a consultation form instead.
10. **FAQ:** Use verified technical and business information. Do not invent warranty or payback details.
11. **Contact/final CTA:** Make phone and inquiry options obvious; preserve working contact methods; provide form success/error feedback.
12. **Footer:** Verified contact details, social links, navigation, and business information.

## 7. Animation and interaction system

Use animation to support hierarchy, comprehension, and quality—not as decoration everywhere.

Suitable effects:
- Scroll-triggered reveal with subtle opacity/transform.
- Staggered heading, text, and button entrances.
- Restrained card hover elevation and image movement.
- Gentle product tilt/rotation where useful.
- Animated energy path in the “how solar works” section.
- Process timeline that activates progressively.
- Counters only when based on real, verified numbers.
- Smooth navigation states and mobile-menu transitions.
- Page transitions only if they improve usability and preserve browser navigation.

Motion rules:
- Prefer transform and opacity.
- Keep timing consistent and purposeful.
- Do not animate every element.
- Support `prefers-reduced-motion`.
- Ensure touch devices do not depend on hover.
- Pause/reduce expensive animation when off-screen.
- Avoid flashing, rapid movement, and uncomfortable motion.

## 8. Responsive design

Design mobile-first and verify at approximately:
- 360–390 px mobile.
- 430 px large mobile.
- 768 px tablet.
- 1366 px laptop.
- 1440 px and larger desktop.

Requirements:
- No horizontal overflow.
- Readable typography and touch-friendly controls.
- 3D scene scales or simplifies on mobile.
- Functional accessible mobile navigation.
- Important content and CTAs remain easy to find.
- Use a lightweight mobile fallback if a desktop 3D scene is too expensive.

## 9. Performance

A visually impressive site that loads slowly is not successful.

- Preserve or improve Core Web Vitals.
- Lazy-load below-the-fold images and 3D assets.
- Use optimized responsive images.
- Compress models and textures; avoid oversized textures and unnecessary geometry.
- Dynamically import 3D libraries where appropriate.
- Provide a static poster/image fallback while 3D loads.
- Reserve layout dimensions to avoid layout shifts.
- Avoid main-thread blocking and unnecessary dependencies.
- Test the production build, not only the dev server.
- If 3D harms performance, simplify the scene rather than sacrificing usability.

## 10. Accessibility, SEO, and quality

Accessibility:
- Semantic HTML and logical heading order.
- Descriptive alt text for meaningful images.
- Keyboard navigation and visible focus.
- Accessible form labels and feedback.
- Adequate contrast.
- Do not convey essential information through color or motion alone.
- Support keyboard use and reduced motion.

SEO:
- Audit and improve title, meta description, canonical URL where applicable, Open Graph metadata, favicon, headings, image alt text, sitemap, and robots configuration.
- Use only verified business information in local-business metadata. Never invent address, hours, ratings, or reviews.

Code quality:
- Preserve the existing framework and architecture unless a compelling reason exists to change them.
- Reuse suitable components and dependencies.
- Keep components focused and styles/design tokens consistent.
- Follow existing lint/format conventions.
- Do not rewrite unrelated business logic or remove routes/integrations without approval.
- Never expose API keys, credentials, or `.env` values.
- Before adding a dependency, explain why, check compatibility, and check whether an existing dependency can do the job.

## 11. Implementation phases

### Phase 1 — Discovery
Audit the repository and live website. Document routes, content, assets, functionality, risks, and preservation requirements.

### Phase 2 — Design direction
Propose the design system (colors, typography, spacing, buttons, cards, shadows, motion), homepage structure, hero concept, and asset requirements.

### Phase 3 — Core redesign
Update global layout/navigation, build the hero first, establish the visual system, and redesign the main sections while preserving working functionality.

### Phase 4 — 3D and motion
Implement the selected 3D/2.5D scene, purposeful animation, fallbacks, reduced-motion support, and mobile behavior.

### Phase 5 — Content and conversion
Refine copy without changing factual meaning, improve product/service presentation, and verify contact forms and inquiry paths.

### Phase 6 — QA
Run existing lint, type-check, and build scripts where available. Test all routes, links, desktop/tablet/mobile layouts, keyboard navigation, reduced motion, console errors, failed requests, image/3D loading, fallbacks, and performance.

### Phase 7 — Final report
Summarize changed files, design improvements, animations, dependencies and reasons, preserved features, tests/build results, limitations, assets still needed, and assumptions requiring owner confirmation.

## 12. Acceptance criteria

- [ ] Existing repository and live website audited before implementation.
- [ ] Existing routes and working functionality preserved.
- [ ] Distinctive, polished solar-energy hero implemented.
- [ ] 3D/2.5D visual is purposeful, responsive, and technically appropriate.
- [ ] Animations are smooth, restrained, and professional.
- [ ] Products and services are clearly explained.
- [ ] Product brands/specifications are accurate and verified.
- [ ] Contact and inquiry actions work.
- [ ] Mobile layout is polished with no horizontal overflow.
- [ ] Accessibility and reduced-motion basics are supported.
- [ ] 3D does not make the site unreasonably slow.
- [ ] No fake testimonials, statistics, warranties, prices, or project claims.
- [ ] Production build succeeds, or pre-existing failures are documented.
- [ ] Final implementation report is provided.

## 13. Communication with the owner

- Explain important design and technical decisions plainly.
- Do not ask the owner to approve every small detail.
- Ask only when business facts, brand assets, or significant decisions cannot safely be inferred.
- Explain before replacing real content or changing business behavior.
- If an effect is too heavy or unsuitable, propose a lighter alternative that preserves the visual intent.
- Prioritize a coherent professional experience over adding effects for their own sake.

## 14. First task — start here

**Do not code yet.**

Inspect the complete local SunSpark repository and https://sunspark-pk.vercel.app/.

Return:
1. Technical audit of the existing application.
2. Page-by-page and section-by-section design audit.
3. Proposed homepage structure.
4. Detailed 3D hero concept: scene, interactions, animation, fallback, and performance strategy.
5. Existing features and links that must be preserved.
6. Phased implementation plan and any assets needed from the owner.

After the audit, proceed phase by phase unless a significant business decision or missing asset requires owner input.

**Final goal:** Make SunSpark Solar Solution feel like a premium, modern renewable-energy company—with a distinctive 3D solar experience, professional storytelling, purposeful animation, and a fast, trustworthy website that turns visitors into genuine customer inquiries.
