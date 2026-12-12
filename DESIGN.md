# Portfolio Direction

Maya's personal portfolio, not a product landing page. The audience needs to understand her work, credentials, and personality quickly.

## References

- https://studio-noun.com/: staggered pinned imagery, deliberate pacing, restrained navigation.
- https://jptrindade.com/: image-led projects, clean typography, scroll-driven changes in scale.
- https://github.com/LottieFiles/motion-design-skill: consistent timing and coordinated motion.

Borrow the principles, not their assets, palettes, copy, or branding.

## Keep

- The approved introduction, University of Michigan, Ann Arbor / New York.
- Cobalt accents, the MG monogram in the navigation and favicon, the current headshot, and real project screenshots.
- All eight projects, with Praxigen first, and every experience category.
- The personal archive, piano videos, and aligned drawing/photo interaction.

## Presentation

- Warm white paper, Instrument Serif headings, DM Sans for reading, and a cobalt M shared by the navigation and favicon. Lead the interactive photo stack with the headshot.
- Lead with the founder bio and current work. Keep the longer introduction in About.
- Praxigen and Relage share the first row. The grid and list draw from the same eight projects. The preview opens a dialog and the arrow goes straight to the destination.
- Center Praxigen and Relage on pale glass covers. Reveal each product screen on hover and keyboard focus. Tapping opens the same viewer directly.
- Keep vertical scrolling free. The personal strip uses native horizontal swipe, snap points, and step controls. The full archive lives at /me.
- Use quick spring feedback on the photo stack and tab highlights. Respect reduced motion and keep all interactions available by keyboard.

## Verification

Build and test desktop, mobile, short windows, reduced motion, keyboard navigation, all project links, gallery controls, drawing flip, and /me and /resume. Preserve content when changing presentation.

Run `npm run test:ui` against the local server on port 4174, or set `BASE_URL` to another preview. Chrome is required. Screenshots default to `/tmp/portfolio-ui-check`; override with `SCREENSHOT_DIR`.
