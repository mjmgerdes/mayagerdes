# Portfolio Direction

Maya's personal portfolio, not a product landing page. The audience needs to understand her work, credentials, and personality quickly.

## References

- https://studio-noun.com/: staggered pinned imagery, deliberate pacing, restrained navigation.
- https://jptrindade.com/: image-led projects, clean typography, scroll-driven changes in scale.
- https://github.com/LottieFiles/motion-design-skill: consistent timing and coordinated motion.

Borrow the principles, not their assets, palettes, copy, or branding.

## Keep

- The approved introduction, University of Michigan, Ann Arbor / New York.
- Lake blue accents, the original white M in a blue square in the navigation, footer and favicon, the current headshot, and real project screenshots.
- All eight projects, with Praxigen first, and every experience category.
- The personal archive, piano videos, and aligned drawing/photo interaction.

## Presentation

- Warm white paper, Instrument Serif headings and DM Sans for reading. Use the mineral blues and dusk tones from the waterfront photos. Lead the interactive photo stack with the headshot. The two city names preview their stadium photos without advancing the stack.
- Lead with the founder bio and current work. Keep the longer introduction in About.
- Praxigen and Relage share the first row. In grid view on wide screens, hovering or focusing a project in the index below changes the shared preview. Touch screens show each project's own image. The preview opens a dialog and the arrow goes straight to the destination.
- Center Praxigen and Relage on pale glass covers. Reveal a contact sheet on hover or keyboard focus. Open the selected screen in the viewer, with swiping on touch devices.
- Keep vertical scrolling free. The personal strip uses native horizontal swipe, mouse drag, snap points, a position slider, and step controls. The full archive at /me groups the same source material by subject. Keep one entry per shot and preserve each photo's aspect ratio.
- Use quick spring feedback on the photo stack and tab highlights. Respect reduced motion and keep all interactions available by keyboard.
- Music lives in the gallery as the original videos. There is no separate player.
- In About, layer three prints (laptops, spacesuit, lab bench) over fine orbital lines. Highlight the matching print on hover or keyboard focus in the bio. Either the print or its phrase opens the same three-photo viewer.
- GSAP coordinates the opening type, scroll-triggered product reveals on touch screens, and the lake scene expanding from the grid. The cortex resolves from points into an engraving. Manual rotation takes priority over scrolling. Lenis remains the only scroll smoother.
- Reserve parallax for image layers: the stacked prints, glass behind the project marks, horizon behind the cortex, and shorter frames in the personal strip. Keep navigation, body copy and product screenshots easy to follow. The generated lakescape is decorative, separate from Maya's own photography.

## Cortex artwork

The model is a simplified adaptation of Anderson Winkler's [Brain for Blender](https://brainder.org/research/brain-for-blender/). See [the credits and license](public/cortex-license.txt) for the source archive. To rebuild the geometry from the extracted OBJ files, run `node scripts/prepare-cortex.mjs path/to/pial_Full_obj`. The fallback `public/cortex.webp` is a still from the same renderer at the initial angle. Keep the credit link visible with either version.

## Verification

Build and test desktop, mobile, short windows, reduced motion, keyboard navigation, all project links, gallery controls, drawing flip, and /me and /resume. Preserve content when changing presentation.

Run `npm run test:ui` against the local server on port 4174, or set `BASE_URL` to another preview. Chrome is required. Screenshots default to `/tmp/portfolio-ui-check`; override with `SCREENSHOT_DIR`.
