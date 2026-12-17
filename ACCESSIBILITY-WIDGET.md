# Accessibility menu integration

The site uses a reviewed, self-hosted copy of `ifrederico/accessible-web-widget` **v1.8.0**. It is a visitor preference tool, not an automated accessibility-compliance solution and not a replacement for semantic HTML, keyboard support, visible focus, reduced-motion support or manual assistive-technology testing.

## Static site

- `site-shell.js` loads `accessibility-widget.js` once.
- The first-party wrapper configures the launcher at bottom-left and loads the pinned bundle from `assets/vendor/accessible-web-widget/v1.8.0/`.
- Readable fonts are local. The menu uses the visitor’s system UI font.
- Developer tools are explicitly disabled, so the production widget must not request `axe-core`.
- Opening website search closes the accessibility panel. Opening the accessibility launcher closes website search without stealing focus back to the search launcher.
- The launcher is locked to the left edge and can be dragged vertically with a mouse, pen or touch. A movement threshold preserves normal tap/click opening, the position is constrained to the visible viewport and its relative Y position is stored locally across pages.
- The vendor’s left/right **Move widget** action is hidden because horizontal movement is intentionally disabled. Keyboard activation still opens and closes the accessibility menu, but repositioning is pointer/touch only.

## WordPress

The same wrapper, vendor bundle, fonts and licences are packaged in `darling-daughters-site-tools`. The **Accessibility menu** setting is disabled by default and must first be tested on WordPress staging.

## Preference storage and privacy

The widget may use local storage, session storage and a first-party cookie fallback for functional accessibility preferences, language, launcher placement and temporary launcher visibility. The Darling Daughters wrapper also stores the launcher’s relative vertical position in local storage. It does not need an account and the integration does not send those preferences to an analytics or advertising service.

The organisation must confirm whether its production consent platform and privacy notice classify this storage as strictly necessary or functional-preference storage before enabling the WordPress setting in production.

## Acceptance checks

Test at 320 CSS pixels, 200% and 400% zoom, with keyboard-only navigation, VoiceOver/NVDA where available, reduced motion and high contrast. Verify every widget option against navigation, forms, service tabs, accordions and website search. Confirm browser network tools show no CDN font, vendor script or `axe-core` requests.

The upstream software is supplied without warranty and does not guarantee WCAG, ADA, Section 508 or other legal compliance. Site owners remain responsible for whole-site testing and remediation.