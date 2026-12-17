# Darling Daughters WordPress migration foundation

This directory is a local-only migration package for rebuilding the approved Darling Daughters prototype in the existing WordPress installation.

It does not connect to, deploy to, or change the live website.

## Package contents

- `themes/darling-daughters-astra-child`: Astra child-theme foundation for WordPress-native presentation.
- `plugins/darling-daughters-site-tools`: durable business settings, staging safeguards, API configuration, website search and accessibility preference integration.
- `docs`: staging, route-mapping, content and acceptance checklists.
- `validate-package.mjs`: read-only structural validation that can run without WordPress or PHP.

## Required installation order on WordPress staging

1. Create a protected clone of the production WordPress site.
2. Confirm the Astra parent theme is installed and up to date.
3. Upload and activate `darling-daughters-astra-child` on staging only.
4. Upload and activate `darling-daughters-site-tools` on staging only.
5. Open **Settings > Darling Daughters** and complete every business, route and API field.
6. Create and assign the Primary and Footer WordPress menus.
7. Create the approved WordPress pages and verify their permalinks.
8. Keep **Staging safeguards** enabled until the production launch checklist is complete.

## Safety defaults

- Staging safeguards default to enabled.
- Search is disabled until every required WordPress route is configured.
- The self-hosted accessibility menu is disabled until staging accessibility, zoom, conflict and privacy checks are complete.
- Form API requests are disabled until an HTTPS API base URL is configured.
- The package does not contain Power Automate URLs or shared secrets.
- The plugin never exposes server-side secrets to browser JavaScript.

## Local validation

From `C:\Users\User\Desktop\Darling Daughters`:

```powershell
node .\wordpress-migration\validate-package.mjs
```

PHP syntax and WordPress runtime validation must also be completed in the WordPress staging environment before activation in production.
