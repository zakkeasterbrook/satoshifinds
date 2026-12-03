# Starter experience — December 3, 2026

## Integration

Import `StarterExperience` from `src/components/base-set/StarterExperience` and wrap the existing museum root. Its `children` remain server-rendered and accessible without JavaScript.

```tsx
<StarterExperience media={{
  bulbasaur: { image: "/images/blog/english-1st-edition-base-set/starter-world-bulbasaur.webp" },
  charmander: { image: "/images/blog/english-1st-edition-base-set/starter-world-charmander.webp" },
  squirtle: { image: "/images/blog/english-1st-edition-base-set/starter-world-squirtle.webp" },
}}>
  {/* Existing complete museum */}
</StarterExperience>
```

Only pass image paths after those assets exist. With no `media` prop, the component shows original dimensional elemental interface scenes and makes no image requests. Each media entry may optionally include an actual `video` URL; the component never describes its CSS animation as a video.

## Behavior

- The first ordinary visit opens an accessible native dialog after hydration. The original article is never hidden in the server response.
- A hash deep link or restored scroll position goes directly to the article.
- Bulbasaur, Charmander and Squirtle choices select forest, ember and tidal palettes respectively.
- A choice begins a ten-second entrance with immediate **Enter museum now**, **Pause animation** and **Choose again** controls.
- Pausing suspends both the visual sequence and the automatic-entry timer.
- Reduced-motion users enter immediately after choosing. All optional video is muted and plays inline.
- A compact **Change starter** button remains available. Preferences persist in this browser; unavailable storage does not block use.
- Escape and Close enter the museum. Native dialog focus containment, return focus and scroll-lock cleanup are included.
- Mobile choices are full-width rows. No horizontal choice carousel or partially visible next item is used.
- Optional atmosphere artwork is separate from real card and packaging photographs. No specimen photo is recolored, altered or used as a fictional reference.

## Theme contract

The wrapper uses `data-starter="bulbasaur|charmander|squirtle"` and these inherited properties:

`--museum-ink`, `--museum-muted`, `--museum-paper`, `--museum-wash`, `--museum-white`, `--museum-line`, `--museum-accent`, `--museum-accent-strong`, `--museum-on-accent`, `--museum-night`, `--museum-night-raised`, `--museum-night-line`, `--museum-on-night`, `--museum-night-muted`, `--museum-glow`.

`--museum-scene` is a CSS `url(...)` for the selected room's supplied image, or `none` when no usable image exists. The card wheel can inherit this same backdrop without keeping a second theme state.

Use `--museum-accent` for accents on dark surfaces and `--museum-accent-strong` for text on light surfaces. Existing modules map their local variables to these inherited tokens with their existing colors as fallbacks. The additional exhibit adapters cover CollectorFieldNotes, VisualExhibits, BuyingDesk, ResearchGraphics and EditionLabPhotos. Theme changes apply to interfaces and surrounding surfaces; source images retain their pixels. Printed output retains its existing neutral treatment.

## Verification

TypeScript checking and whitespace checks passed after implementation. Live browser checks are the integrating agent's release step: first visit, all three choices, immediate entry, pause/resume, returning preference, hash deep link, Escape, 320/360/390/430-pixel views and reduced motion. This document does not claim those browser checks have already been performed.

### Pause readability correction

The integrating agent's preview check found that an immediate pause could freeze the entrance caption at its initial opacity of zero. Removed the caption's entry animation: the heading and introductory copy now render fully visible from the first frame, while scenery, progress and the automatic-entry timer retain their existing pause/resume behavior. No timing or theme-storage code changed. A separate source review confirmed that Escape still enters the museum and releases the dialog, saved themes remain validated with a safe storage fallback, and reduced motion still skips the animated reveal. Browser confirmation of the correction remains with the integrating agent.
