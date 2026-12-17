# Search assistant WordPress migration

## Current integration finding

The local website and the WordPress website are separate implementations. The local pages use `site-shell.js` to create their shared header and footer. Production is a WordPress site using the Astra/Elementor stack behind LiteSpeed.

Adding the assistant to `site-shell.js` therefore enables it on the local prototype only. It does not make the assistant available on WordPress-rendered pages.

The assistant is deliberately independent of `server.js`, `form-backend.js`, the contact API, the referral API and Microsoft 365. It performs no network requests, stores no queries and emits no analytics events.

## Assets to migrate

Copy these reviewed frontend assets into a small custom plugin or the active child theme:

- `search-assistant.js`
- The scoped `.search-assistant` CSS rules from `styles.css`

A custom plugin is preferred because the assistant can remain enabled if the presentation theme changes. Do not edit the parent Astra theme directly.

## Route verification requirement

The local default route map uses verified local files such as `nursing-care.html`. WordPress permalinks must not be inferred from those filenames.

Before enabling the assistant in WordPress staging:

1. Open every approved destination in the WordPress page editor or page list.
2. Record its current public permalink.
3. Confirm that the page is published or intentionally available in staging.
4. Add the exact verified path to the route map below.
5. Open every result from the rendered assistant and confirm that it returns the expected page rather than a redirect, draft, search page or 404 response.

The browser configuration must be printed before `search-assistant.js` loads:

```html
<script>
window.DarlingDaughtersSearchConfig = {
  routes: {
    home: "VERIFIED_WORDPRESS_PATH",
    services: "VERIFIED_WORDPRESS_PATH",
    ndis: "VERIFIED_WORDPRESS_PATH",
    ndisSupport: "VERIFIED_WORDPRESS_PATH",
    supportAtHome: "VERIFIED_WORDPRESS_PATH",
    personalCare: "VERIFIED_WORDPRESS_PATH",
    communityAccess: "VERIFIED_WORDPRESS_PATH",
    supportCoordination: "VERIFIED_WORDPRESS_PATH",
    capacityBuilding: "VERIFIED_WORDPRESS_PATH",
    supportedLiving: "VERIFIED_WORDPRESS_PATH",
    householdSupport: "VERIFIED_WORDPRESS_PATH",
    nursingCare: "VERIFIED_WORDPRESS_PATH",
    agedCare: "VERIFIED_WORDPRESS_PATH",
    sda: "VERIFIED_WORDPRESS_PATH",
    locations: "VERIFIED_WORDPRESS_PATH",
    resources: "VERIFIED_WORDPRESS_PATH",
    contact: "VERIFIED_WORDPRESS_PATH",
    referral: "VERIFIED_WORDPRESS_PATH"
  }
};
</script>
```

Do not replace the placeholders until each WordPress route has been verified in staging.

## WordPress mounting approach

The plugin or child theme should:

1. Enqueue the assistant stylesheet after the site stylesheet.
2. Print the verified route configuration before the assistant script.
3. Add `<div data-search-assistant></div>` through `wp_footer` on approved public pages.
4. Enqueue `search-assistant.js` in the footer after the configuration.
5. Exclude WordPress administration, login, preview and other non-public contexts.
6. Avoid adding `async` to the assistant script because its route configuration must be available first.

The local `site-shell.js` mount must not be copied into WordPress. WordPress should supply only the mount element, configuration and enqueued assets.

## Staging acceptance checks

- Verify every configured result route.
- Test with LiteSpeed cache enabled and after a controlled cache purge.
- Confirm Wordfence and other security controls do not remove the inline route configuration or block the local script.
- Test Astra/Elementor desktop, tablet and mobile breakpoints.
- Check the launcher against sticky navigation, cookie controls and all public forms.
- Confirm keyboard opening, Escape closing, focus return, visible focus and screen-reader status announcements.
- Confirm page source and browser network tools show no search query requests, storage writes or analytics events.
- Repeat the natural-language and service-distinction cases in `search-assistant-tests.mjs` against rendered WordPress results.
- Verify service catalogue result anchors select the correct collection, reveal collapsed cards and focus the matching service.
- Preserve the approved intent aliases, negation handling, confidence labels and related-result fallback when copying the search script.

Production deployment requires a separate approval after WordPress staging validation. This implementation does not deploy or change production.