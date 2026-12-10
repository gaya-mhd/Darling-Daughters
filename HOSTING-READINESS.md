# Darling Daughters Node.js Hosting Readiness Assessment

**Assessment date:** 9 December 2026

**Assessment type:** Read-only application and hosting review

**Production website:** `https://darlingdaughterscare.com.au`
**Decision sought:** Whether the existing Node.js contact/referral backend can operate alongside the current WordPress website on the existing hosting platform.

## 1. Executive summary

The existing hosting account appears capable of running the Darling Daughters Node.js forms backend alongside the WordPress website. The strongest evidence is that the account has user-level access to the CloudLinux **Setup Node.js App** interface, not merely a server-wide plugin installation.

The recommended architecture is:

```text
WordPress website
https://darlingdaughterscare.com.au

Node.js forms API
https://api.darlingdaughterscare.com.au
```

This should be treated as **conditionally ready**, rather than ready for immediate production deployment. Account-level Node.js access, subdomain capacity, SSL support, and outbound HTTPS compatibility are present in principle, but several operational details could not be verified without creating an application or changing hosting state. These include the available Node.js versions, environment-variable controls, application lifecycle controls, log access, injected port behaviour, resource limits, and certificate issuance for a new API subdomain.

A same-origin arrangement in which WordPress continues to call `/api/contact` and `/api/referrals` would require LiteSpeed or virtual-host proxy configuration that has not been confirmed. A dedicated API subdomain is therefore the lowest-risk approach on the current platform.

No hosting settings, DNS records, certificates, applications, files, or deployments were changed during this assessment.

## 2. Readiness decision

**Status: Conditionally suitable for same-account deployment.**

Proceed with the existing hosting account only after DreamIT or the hosting administrator confirms the items in [Section 9](#9-questions-for-dreamit-or-the-hosting-administrator), especially:

1. A supported Node.js version of 18 or newer is available.
2. The Node Selector supports persistent environment variables and application restart controls.
3. The application receives a usable listening port and reverse-proxy route.
4. Logs are available for application startup and runtime failures.
5. A new `api.darlingdaughterscare.com.au` subdomain can receive a valid certificate.
6. Outbound HTTPS requests to Microsoft Power Automate are permitted.

If any of those requirements cannot be met reliably, retain WordPress on the current hosting and place the Node API on a separate managed Node.js platform.

## 3. Scope and method

The assessment covered:

- The local Node.js server and form-delivery code.
- Contact and referral frontend API calls.
- Runtime scripts and environment-variable requirements.
- Microsoft Power Automate integration requirements.
- The public production website and its current `/api/health` behaviour.
- Authenticated, read-only DirectAdmin account and plugin information.
- Domain, subdomain, TLS, feature, and account-limit summaries exposed by DirectAdmin.

The assessment did not:

- Create a Node.js application.
- Create a subdomain or DNS record.
- Request or renew a certificate.
- Upload application files.
- Change WordPress, LiteSpeed, PHP, or virtual-host configuration.
- Configure production secrets.
- Send live contact or referral submissions.
- Test production Power Automate flows.

## 4. Existing application architecture

### 4.1 Local project type

The reviewed project is a standalone static frontend plus a plain Node.js HTTP server. It is not currently implemented as a WordPress theme or plugin.

The production website is a separate WordPress installation. Consequently, deploying the local project wholesale is neither required nor recommended merely to operate the forms backend.

### 4.2 Node.js runtime

The application starts with:

```text
npm start
```

which runs:

```text
node server.js
```

The project has no declared third-party runtime dependencies. It relies on Node.js built-in modules and the global `fetch` implementation. A supported **Node.js 18 or newer** runtime is therefore required.

The server uses:

- `HOST`, defaulting to `127.0.0.1`.
- `PORT`, defaulting to `4173`.
- `server.js` as the startup file.

On managed hosting, the platform-provided host and port behaviour must take precedence. The configured application should not expose an arbitrary public port directly.

### 4.3 API endpoints

The backend provides:

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Basic service health response |
| `POST` | `/api/contact` | Validate and deliver a contact enquiry |
| `POST` | `/api/referrals` | Validate and deliver an NDIS referral |

The server also contains static-file serving logic because it supports local standalone development. For production alongside WordPress, only the API routes need to be publicly used.

### 4.4 Required environment variables

The production application requires:

| Variable | Required | Purpose |
|---|---:|---|
| `CONTACT_POWER_AUTOMATE_URL` | Yes | Contact Power Automate HTTP trigger URL |
| `REFERRAL_POWER_AUTOMATE_URL` | Yes | Referral Power Automate HTTP trigger URL |
| `POWER_AUTOMATE_SHARED_SECRET` | Yes | Shared secret sent to both flows |
| `ALLOWED_ORIGINS` | Yes | Comma-separated WordPress origins permitted to submit forms |
| `HOST` | Platform-dependent | Listener address; normally supplied or prescribed by the host |
| `PORT` | Platform-dependent | Listener port; normally supplied by the host |

Recommended allowed origins are:

```text
https://darlingdaughterscare.com.au,https://www.darlingdaughterscare.com.au
```

Only include the `www` origin if it is actually used by visitors or redirects can preserve a browser origin that requires it.

The real trigger URLs and shared secret must be stored in the hosting environment-variable interface. They must not be committed to Git, uploaded in a public web directory, or written into this report.

### 4.5 Failure behaviour

The backend intentionally fails safely when Microsoft 365 integration is unavailable:

- Missing flow URLs or shared secret produce an HTTP `503` response.
- Upstream delivery failures produce an HTTP `502` response.
- The frontend therefore cannot show a false success solely because the web server accepted a request.

The server also includes:

- Server-side validation.
- Origin checking.
- JSON content-type enforcement.
- Request-size limits.
- Basic in-memory rate limiting.
- A honeypot field.
- Short-lived duplicate suppression.
- Spreadsheet formula-injection mitigation.

The in-memory rate limiter and duplicate cache reset whenever the process restarts and are not shared between multiple application workers. This is acceptable as an initial abuse-control layer but should not be treated as a durable or distributed security control.

## 5. Confirmed hosting findings

### 5.1 Public website

The public production site is served by LiteSpeed and PHP and is running WordPress. The observed WordPress stack includes Elementor/Astra and security-related plugins such as Wordfence.

The current public result for:

```text
https://darlingdaughterscare.com.au/api/health
```

is HTTP `404`. The request currently reaches the existing LiteSpeed/PHP website rather than the Node.js backend. There is no current same-origin route from `/api/*` to this Node application.

The proposed public API hostname:

```text
api.darlingdaughterscare.com.au
```

did not resolve publicly during the assessment. It is not currently deployed.

### 5.2 DirectAdmin account features

Authenticated read-only inspection confirmed:

- The DirectAdmin account is active.
- SSL support is enabled.
- Let's Encrypt/ACME functionality is exposed.
- Cron is enabled.
- SSH is disabled.
- Git is disabled.
- The account hosts two domains.
- The package permits up to ten subdomains.
- No DirectAdmin-managed subdomains were listed for either hosted domain.
- No existing `api`, staging, development, or test subdomain was identified.
- The main domain has a valid automatically managed certificate.
- The account's user role has a **Setup Node.js App** menu entry.
- The Node.js Selector page returns successfully for this user and loads the CloudLinux Node.js Selector application assets.

These results establish account-level access to the Node.js Selector. They are stronger evidence than merely finding the plugin installed on the server.

### 5.3 Deployment access

Because SSH and Git are disabled, likely deployment methods are:

- DirectAdmin File Manager upload.
- Uploading and extracting a release archive.
- A hosting-provider deployment facility not yet identified.
- Temporarily enabling a controlled deployment method through the provider.

Production deployment should use a release archive containing only the backend files needed to run the API. It should not overwrite the WordPress document root.

### 5.4 TLS observation for the second hosted domain

DirectAdmin reported the primary domain's automatic certificate as valid. It reported the second hosted domain's automatic certificate as invalid at the time of inspection.

That issue does not directly prevent creating an API subdomain under `darlingdaughterscare.com.au`, but the second domain's certificate should be reviewed separately by the account owner or provider.

## 6. Recommended architecture

### 6.1 Preferred option: dedicated API subdomain on the same account

```text
Browser
  |
  |-- Website pages and forms
  |   https://darlingdaughterscare.com.au
  |             |
  |             +-- WordPress / LiteSpeed / PHP
  |
  |-- Form JSON requests
      https://api.darlingdaughterscare.com.au/api/contact
      https://api.darlingdaughterscare.com.au/api/referrals
                    |
                    +-- CloudLinux Node.js application
                              |
                              +-- HTTPS to Microsoft Power Automate
                                        |
                                        +-- Microsoft 365 workflow and storage
```

Advantages:

- Leaves the WordPress virtual host and document root intact.
- Uses the account's confirmed Node.js Selector access.
- Avoids depending on unverified LiteSpeed path proxy configuration.
- Provides clear separation of application logs and runtime settings.
- Allows independent API health checks and certificate management.
- Makes rollback straightforward because the WordPress site remains separate.

Required implementation work after hosting confirmation:

1. Create `api.darlingdaughterscare.com.au` in DirectAdmin or through DreamIT.
2. Point the subdomain at the Node.js Selector application using the host's supported integration.
3. Issue and validate TLS for the API hostname.
4. Upload a minimal Node API release.
5. Configure the startup file and environment variables.
6. Change the WordPress form code to call the absolute API hostname, unless WordPress is separately configured to proxy `/api/*`.
7. Ensure `ALLOWED_ORIGINS` contains the exact WordPress origin or origins.
8. Test both Power Automate flows end to end.

Because the frontend currently sends requests to relative paths, it will not automatically use the API subdomain. A later frontend/WordPress integration change will be required for this architecture.

### 6.2 Alternative: same-origin `/api/*` reverse proxy

This option would preserve the existing frontend paths:

```text
https://darlingdaughterscare.com.au/api/contact
https://darlingdaughterscare.com.au/api/referrals
```

LiteSpeed would need to forward `/api/*` to the managed Node.js application while all other routes continue to use WordPress.

Potential advantages:

- No cross-origin browser requests.
- The frontend can retain its current relative URLs.
- One public hostname and certificate.

Risks and unknowns:

- User-level reverse-proxy controls were not confirmed.
- WordPress rewrite rules may intercept or conflict with the path.
- LiteSpeed virtual-host changes may require provider intervention.
- Proxy header handling and the effective origin must be tested.
- A WordPress, LiteSpeed, or `.htaccess` change could accidentally break API routing.

**Recommendation:** Do not select this option unless DreamIT explicitly confirms and supports persistent `/api/*` proxy rules for the account.

### 6.3 Fallback: externally hosted Node.js API

If the current host cannot provide the required Node version, environment variables, logs, reliable process management, or outbound connectivity, retain WordPress on the existing account and deploy the API to a managed Node.js service.

The public architecture can still use:

```text
https://api.darlingdaughterscare.com.au
```

with DNS pointing to the external service. This preserves the frontend integration design and allows the hosting location to change later without another frontend URL change.

This option may add a separate service, billing arrangement, and data-processing vendor. Australian privacy, data residency, access control, logging, and breach-response requirements should be reviewed before selecting a provider because referral submissions may contain sensitive health and disability information.

### 6.4 WordPress-native replacement

A WordPress-native form implementation is possible, but it is not the preferred first option merely to work around deployment uncertainty. Rebuilding the form processing as a plugin or third-party form workflow would require a new security, validation, privacy, Microsoft 365 integration, and testing review.

Consider this only if neither same-account nor externally hosted Node.js operation is acceptable.

## 7. Production deployment prerequisites

Before deployment, confirm all of the following:

### Hosting and routing

- [ ] Node.js 18 or newer is selectable.
- [ ] The host documents the correct application root and startup file.
- [ ] The platform supplies or documents `PORT` and listener-address requirements.
- [ ] `api.darlingdaughterscare.com.au` can route to the Node application.
- [ ] TLS can be issued and renewed automatically for the API hostname.
- [ ] HTTP redirects to HTTPS.
- [ ] Application logs are accessible.
- [ ] The application restarts after a crash and server reboot.
- [ ] Outbound HTTPS to Power Automate is permitted.
- [ ] Relevant CPU, memory, task, and I/O limits are documented.

### Application and Microsoft 365

- [ ] Production contact and referral Power Automate flows exist.
- [ ] Both flows validate `X-Darling-Daughters-Secret` before processing data.
- [ ] A long, unique production shared secret has been generated.
- [ ] Flow URLs and the secret are stored only as hosting environment variables.
- [ ] `ALLOWED_ORIGINS` contains only approved production origins.
- [ ] Notification and storage destinations are confirmed.
- [ ] Power Automate failures are monitored.
- [ ] Retention and access policies for referral information are approved.

### WordPress integration

- [ ] The production form code targets the selected API URL.
- [ ] Contact and referral field names match the backend schema.
- [ ] Browser CORS preflight and POST requests succeed where applicable.
- [ ] User-facing failure messages provide a safe alternative contact method.
- [ ] WordPress caching or security plugins do not block API requests.
- [ ] No Power Automate URL or shared secret is exposed in browser source.

### Operations

- [ ] A named person owns deployment and rollback.
- [ ] A deployment archive and checksum are retained.
- [ ] Environment variables are backed up securely outside the public web root.
- [ ] A log-review and incident-response process exists.
- [ ] A low-risk deployment window is selected.
- [ ] The previous form workflow remains available until verification is complete.

## 8. Capabilities not verified

The following were not verified because doing so would require creating an application, changing hosting state, or receiving provider documentation:

| Capability | Status | Why it matters |
|---|---|---|
| Available Node.js versions | Not verified | Node.js 18+ is required for global `fetch` |
| Existing Node.js application list | Not conclusively verified | Avoids naming/root conflicts |
| Application-root controls | Not verified | Determines safe separation from WordPress |
| Startup-file controls | Not verified | Must support `server.js` |
| Environment-variable controls | Not verified | Required for URLs, secret, origins, and listener settings |
| Platform-supplied `PORT` | Not verified | Required for reverse-proxy connectivity |
| Listener host requirement | Not verified | Managed platforms may require a prescribed interface |
| Start, stop, restart controls | Not verified | Required for deployment and recovery |
| Crash/reboot recovery | Not verified | Required for production availability |
| Application log access | Not verified | Required for diagnosing failed submissions |
| Log retention and rotation | Not verified | Required for operations and privacy management |
| Same-origin `/api/*` proxy support | Not verified | Determines whether relative frontend URLs can remain |
| API-subdomain routing procedure | Not verified | Required to expose the application safely |
| TLS issuance for a new API subdomain | Not verified | Required for production form data |
| Effective Node resource limits | Not verified | DirectAdmin returned zero-valued limit fields whose meaning was unclear |
| Outbound Power Automate connectivity | Not verified | Required for form delivery |
| Multiple workers/processes | Not verified | Affects in-memory limiting and duplicate handling |
| Staging application support | Not verified | Important for safe release testing |
| Backup coverage | Not verified | Application files and secrets need recoverability |

Zero-valued CloudLinux resource-limit fields must not be interpreted as either unlimited capacity or no capacity without provider clarification.

## 9. Questions for DreamIT or the hosting administrator

Send the following questions before deployment:

1. Which Node.js versions are currently available to this DirectAdmin account through **Setup Node.js App**?
2. Is Node.js 18 or a newer supported LTS release available and maintained with security updates?
3. What application root and startup file should be configured for a plain Node HTTP application using `server.js`?
4. Does the platform inject a `PORT` environment variable? What host/interface must the application bind to?
5. Can persistent secret environment variables be configured through DirectAdmin without placing them in the public document root?
6. Can `api.darlingdaughterscare.com.au` be mapped directly to a Node Selector application while the apex domain continues to run WordPress?
7. Will Let's Encrypt automatically include and renew the API subdomain certificate?
8. Is user-level or provider-managed reverse proxying from `darlingdaughterscare.com.au/api/*` to the Node application supported?
9. Where are Node application stdout/stderr and startup logs available, and how long are they retained?
10. Does the application restart automatically after a crash, package maintenance, or server reboot?
11. What CPU, memory, process/task, and disk-I/O limits apply to the Node application?
12. Are outbound HTTPS POST requests to Microsoft Power Automate trigger URLs allowed?
13. Are there firewall, request-body, timeout, or rate limits that could affect form submissions?
14. Can separate staging and production Node applications or subdomains be created within the package?
15. How should files be deployed when SSH and Git access are disabled?
16. Are Node application files, configuration, and environment variables included in account backups? How are they restored?
17. Can access logs avoid recording request bodies, query strings, Power Automate URLs, and secrets?

## 10. Proposed deployment procedure

This is a future implementation procedure, not work performed during this assessment.

### Phase 1: provider confirmation

1. Obtain written answers to the questions in Section 9.
2. Confirm the selected supported Node.js version.
3. Confirm the deployment and rollback owner.
4. Confirm how TLS and logs will work before sending real personal information.

### Phase 2: staging or isolated setup

1. Create a non-production Node application if the package supports one.
2. Upload only the minimum release files, including:
   - `server.js`
   - `form-backend.js`
   - `package.json`
3. Do not upload `.env`, test credentials, Git history, or unrelated site files.
4. Configure non-production Power Automate flows and a non-production shared secret.
5. Start the application and inspect startup logs.
6. Verify the health endpoint over HTTPS.
7. Test validation, origin rejection, payload limits, upstream failure handling, and successful flow delivery.

### Phase 3: production setup

1. Create and verify `api.darlingdaughterscare.com.au`.
2. Issue and validate its TLS certificate.
3. Configure production environment variables.
4. Start the application and verify logs contain no secrets.
5. Confirm `/api/health` returns the expected JSON response through the public API hostname.
6. Update the WordPress form integration to use the API hostname.
7. Purge only relevant WordPress/LiteSpeed caches.
8. Submit one controlled contact enquiry and one controlled referral using approved test data.
9. Confirm browser success, API status, Power Automate run, destination record, notification, and reference number.
10. Monitor logs and flow runs during the deployment window.

### Phase 4: post-deployment

1. Remove test records according to the approved data-handling process.
2. Document the deployed runtime, application root, startup file, environment-variable names, and restart procedure.
3. Schedule certificate, application-health, and Power Automate monitoring.
4. Review resource usage after normal traffic begins.
5. Rotate the shared secret periodically and immediately after any suspected disclosure.

## 11. Acceptance tests

Production should not be considered ready until all applicable tests pass.

### Transport and routing

- [ ] API DNS resolves to the intended service.
- [ ] HTTPS presents a valid certificate for the API hostname.
- [ ] Plain HTTP redirects to HTTPS.
- [ ] `GET /api/health` returns HTTP `200` and the expected service response.
- [ ] Unknown API routes return a controlled `404` response.

### Contact endpoint

- [ ] Valid contact data returns HTTP `201` with a reference.
- [ ] Required-field errors return HTTP `422`.
- [ ] An unapproved origin returns HTTP `403`.
- [ ] A non-JSON request returns HTTP `415`.
- [ ] An oversized request returns HTTP `413`.
- [ ] A missing or failed Power Automate configuration does not return false success.
- [ ] The Power Automate destination receives the expected sanitised fields.

### Referral endpoint

- [ ] Valid referral data returns HTTP `201` with a reference.
- [ ] Consent is required.
- [ ] Invalid dates, plan ordering, services, and risk selections are rejected.
- [ ] Sensitive data does not appear in browser URLs, access logs, or public error output.
- [ ] The Power Automate destination receives the expected sanitised fields.
- [ ] Notifications contain the correct reference and approved information.

### Resilience

- [ ] Restarting the application restores service.
- [ ] A host or process restart restores service automatically or triggers an alert.
- [ ] Upstream timeouts produce a safe user-facing failure.
- [ ] Repeated requests trigger the intended abuse control.
- [ ] Logs support diagnosis without exposing secrets or unnecessary sensitive content.

## 12. Rollback plan

The dedicated-subdomain design allows rollback without replacing or restoring WordPress.

If production verification fails:

1. Restore the previous WordPress form endpoint or temporarily disable online submission with a clear phone/email alternative.
2. Stop traffic to the API by reverting the frontend API URL or the API DNS/routing change, according to the provider-approved procedure.
3. Preserve application and Power Automate failure logs for investigation, subject to privacy controls.
4. Do not delete the previous working form configuration until successful submissions are confirmed.
5. Rotate the shared secret if exposure is suspected.
6. Remove any failed test records through the approved Microsoft 365 data process.
7. Correct and retest in staging before another production attempt.

Do not use DNS deletion as the only emergency control unless its caching and propagation characteristics are understood. Reverting the frontend integration or disabling the application route is usually more predictable.

## 13. Security and privacy considerations

Referral submissions may contain identifying, health, disability, plan, contact, address, and risk information. The production design should therefore follow data-minimisation and least-privilege principles.

Minimum controls include:

- HTTPS for every browser-to-API and API-to-Microsoft request.
- No secrets in source control, frontend JavaScript, URLs, or public files.
- A unique, high-entropy shared secret checked by Power Automate.
- Restricted DirectAdmin and Microsoft 365 administrator access.
- Multi-factor authentication wherever available.
- Log configuration that does not record request bodies or secrets.
- Defined retention, deletion, backup, restoration, and breach-response processes.
- Periodic review of Power Automate connections and destination permissions.
- Monitoring for repeated failures, abuse, and unexpected submission volume.

The temporary DirectAdmin Login Key used for the read-only assessment must be revoked. Any primary password disclosed through an insecure channel should be rotated, and DirectAdmin two-factor authentication should be enabled if available.

## 14. Evidence summary

| Evidence | Result | Implication |
|---|---|---|
| Node.js Selector plugin metadata | User-role **Setup Node.js App** entry | Account-level Node access is available in principle |
| Node.js Selector page | Authenticated HTTP `200` | The user can open the Node application interface |
| Main public site | LiteSpeed/PHP response | WordPress remains on its existing stack |
| Main-domain `/api/health` | HTTP `404` from current site | No current route to the Node backend |
| Proposed API hostname | Not publicly resolving | API subdomain has not been deployed |
| Subdomain package limit | Ten | A dedicated API subdomain is feasible in principle |
| Listed managed subdomains | None for either hosted domain | No identified naming conflict with `api` |
| Main-domain certificate | Valid automatic certificate | ACME works for the primary domain |
| SSH | Disabled | Shell-based deployment is not currently available |
| Git feature | Disabled | Control-panel/archive deployment is likely required |
| Cron | Enabled | Scheduled tasks are available, though not needed for the current API |
| Repository runtime dependencies | No third-party packages declared | Deployment is small and does not require package installation for dependencies |
| Application use of global `fetch` | Present | Node.js 18+ is required |

## 15. Final recommendation

Subject to provider confirmation of the unverified operational controls, deploy the existing Node.js forms backend on the current account under:

```text
https://api.darlingdaughterscare.com.au
```

Keep WordPress at:

```text
https://darlingdaughterscare.com.au
```

Do not attempt a same-origin `/api/*` proxy unless DreamIT confirms that it is supported and provides a persistent configuration method. If the current account cannot provide Node.js 18+, secure environment variables, reliable process recovery, logs, TLS, or outbound Power Automate access, use an external managed Node.js service behind the same API hostname instead.

The hosting platform is therefore **promising and likely suitable, but not fully production-verified**. The next action is provider confirmation—not deployment.