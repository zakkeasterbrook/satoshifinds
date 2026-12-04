# Base Set page motion — December 3, 2026

## Change

The selected starter now has a visible fixed scene throughout the museum, including while reading lower sections. Leaves travel down beside the page; embers and bubbles rise. Low-opacity grass, flame and wave scenery occupies the bottom corners. The old mask that limited the mobile layer to 3–16 pixels has been removed. Mobile particle limits use explicit particle indices, avoiding sibling-order counting errors.

The full photographic cover translates gently without cropping or changing its image. Box, pack and holo display frames float with staggered timing. A theme-colored gallery light moves automatically behind the content, so touch users no longer need a mouse to see motion. Source images, their dimensions, links and credits are unchanged.

All motion inherits the existing pause state. Reduced-motion settings and hidden-tab behavior remain respected. Decorative scenery does not intercept pointer events. No video, animation package, scroll listener or new external asset was added.

## Verification

- `npm run typecheck` passed.
- Full production build passed: content, image records, 102-card visuals, TypeScript, prerendering, SEO HTML and runtime bundle checks. Existing unrelated SEO warnings were retained.
- Reviewed the local museum through the supported cloud browser at iframe widths 320, 390 and 430 pixels (content widths 305, 375 and 415 with the browser scrollbar). Content and document widths matched; no horizontal document overflow.
- Measured different computed transforms across successive observations for the fixed particles, cover and four visible display frames. Confirmed ongoing movement after navigating to the card-back exhibit lower in the article.
- Selected all three themes and confirmed running animations for fire, grass and water.
- Paused effects and observed identical transforms across successive samples for particles, cover and display frames; all reported `animation-play-state: paused`. Resumed successfully.
- Inspected grass and water screenshots while reading lower sections; the center text remains readable and controls remain available.
- Independent source review checked pause inheritance, reduced-motion handling, keyboard focus and photo preservation.

These are Chrome phone-width checks, not testing on a physical iPhone Safari device. The temporary browser review harness was removed before publication.
