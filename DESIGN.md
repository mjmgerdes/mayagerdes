# Portfolio Direction

Maya's personal portfolio, not a product landing page. The audience needs to understand her work, credentials, and personality quickly.

## References

- https://studio-noun.com/: staggered pinned imagery, deliberate pacing, restrained navigation.
- https://jptrindade.com/: image-led projects, clean typography, scroll-driven changes in scale.
- https://github.com/LottieFiles/motion-design-skill: consistent timing and coordinated motion.

Borrow the principles, not their assets, palettes, copy, or branding.

## Keep

- The approved introduction, University of Michigan, Ann Arbor / New York.
- Cobalt accents, the original white M in a blue square in the navigation, footer and favicon, the current headshot, and real project screenshots.
- All eight projects, with Praxigen first, and every experience category.
- The personal archive, piano videos, and aligned drawing/photo interaction.

## Presentation

- Warm white paper, Instrument Serif headings and DM Sans for reading. Lead the interactive photo stack with the headshot. The two city names preview their stadium photos without advancing the stack.
- Lead with the founder bio and current work. Keep the longer introduction in About.
- Praxigen and Relage share the first row. The grid and list draw from the same eight projects. The preview opens a dialog and the arrow goes straight to the destination.
- Center Praxigen and Relage on pale glass covers. Reveal a contact sheet on hover or keyboard focus. Open the selected screen in the viewer, with swiping on touch devices.
- Keep vertical scrolling free. The personal strip uses native horizontal swipe, snap points, and step controls. The full archive lives at /me.
- Use quick spring feedback on the photo stack and tab highlights. Respect reduced motion and keep all interactions available by keyboard.
- Keep the music player silent until the visitor starts it. When playback scrolls out of view, offer pause and resume in the navigation. Never play a video and a recording together.

## Verification

Build and test desktop, mobile, short windows, reduced motion, keyboard navigation, all project links, gallery controls, drawing flip, and /me and /resume. Preserve content when changing presentation.

Run `npm run test:ui` against the local server on port 4174, or set `BASE_URL` to another preview. Chrome is required. Screenshots default to `/tmp/portfolio-ui-check`; override with `SCREENSHOT_DIR`.
