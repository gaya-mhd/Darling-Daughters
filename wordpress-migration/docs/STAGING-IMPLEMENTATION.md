# WordPress staging implementation

## Non-negotiable safeguards

- Work in a password-protected staging clone, never directly in production.
- Keep WordPress search-engine visibility disabled on staging.
- Keep the plugin's staging safeguards enabled.
- Use synthetic data only until privacy, Microsoft 365 and hosting approval is complete.
- Take a verified production backup before any launch deployment.
- Do not edit the Astra parent theme.

## Migration sequence

### 1. Foundation

- Install and activate the child theme.
- Install and activate the site-tools plugin.
- Configure verified business identity and contact details.
- Configure WordPress menus.
- Confirm the staging banner and `noindex` response are present.

### 2. Shared design

- Rebuild the prototype header and footer using the child theme and WordPress menus.
- Recreate approved typography, colours, spacing, buttons, cards and focus styles.
- Upload only production-approved images to the WordPress media library.
- Do not upload the complete local `assets` directory.

### 3. Pages

Migrate and approve pages in this order:

1. Home
2. Services
3. NDIS overview
4. Support at Home
5. Nursing care
6. Individual service pages
7. SDA housing partners
8. Locations
9. About
10. Resources and FAQs
11. Contact
12. Referral
13. Privacy Policy
14. Terms & Conditions

### 4. Routes

- Record the final WordPress permalink for every approved page.
- Enter the exact URLs in **Settings > Darling Daughters**.
- Enable website search only after every required route is populated and tested.
- Record all old-to-new redirects in `ROUTE-MAP.md`.

### 5. Forms

- Deploy the forms API independently under an approved HTTPS hostname.
- Complete CORS and production security work before connecting WordPress.
- Enter only the public API base URL in WordPress.
- Never enter Power Automate trigger URLs or shared secrets in WordPress browser settings.
- Test contact and referral flows with synthetic data from browser to final destination.

### 6. Release

- Complete `PUBLISH-ACCEPTANCE.md`.
- Obtain legal and content approval.
- Verify backups and rollback.
- Disable staging safeguards only as part of the approved production launch.
