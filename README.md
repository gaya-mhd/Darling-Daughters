# Darling Daughters website

This project serves the website and provides server-side endpoints for the contact and NDIS referral forms. Accepted submissions are forwarded to Microsoft Power Automate, where the production flows add an Excel row in protected SharePoint storage and email `hello@darlingdaughterscare.com.au`.

The flow URLs and shared secret are server-only configuration. They must never be added to HTML or browser JavaScript.

## Run

```powershell
npm start
```

Open `http://127.0.0.1:4173`. Without Microsoft flow environment variables, pages remain viewable but form submissions return a service-unavailable message rather than a false success.

## Test

```powershell
npm test
```

The test suite uses a mocked delivery boundary and does not send email or modify Microsoft 365.

## Configuration

Copy the variable names from `.env.example` into the production hosting platform's secret or environment settings. This application does not load `.env` files automatically.

Required variables:

- `CONTACT_POWER_AUTOMATE_URL`
- `REFERRAL_POWER_AUTOMATE_URL`
- `POWER_AUTOMATE_SHARED_SECRET`
- `ALLOWED_ORIGINS`

See `MICROSOFT-365-SETUP.md` for the workbook, table and Power Automate setup.