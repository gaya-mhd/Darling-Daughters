# Microsoft 365 form delivery setup

## Storage location

Create `Darling Daughters Website Enquiries.xlsx` in a restricted SharePoint document library rather than an employee's personal OneDrive. Grant access only to authorised intake staff and the account that owns the flows.

Create two real Excel tables. Worksheet names can vary, but the table names must be:

- `ContactEnquiries`
- `NDISReferrals`

## ContactEnquiries columns

`Reference`, `ReceivedAt`, `Name`, `Phone`, `Email`, `Topic`, `Message`, `SourcePage`, `Status`, `AssignedTo`, `FollowUpDate`, `StaffNotes`

## NDISReferrals columns

`Reference`, `ReceivedAt`, `ParticipantName`, `ParticipantDob`, `ParticipantEmail`, `ParticipantAddress`, `NdisNumber`, `FirstNations`, `PlanType`, `PlanStart`, `PlanEnd`, `PlanManager`, `PlanManagerContact`, `FundsHours`, `Services`, `ServiceLocation`, `AppointmentContact`, `ServiceNotes`, `ReferrerName`, `Organisation`, `ReferrerEmail`, `ReferrerPhone`, `ContactDetails`, `Risk1Answer`, `Risk1Level`, `Risk1Note`, `Risk2Answer`, `Risk2Level`, `Risk2Note`, `Risk3Answer`, `Risk3Level`, `Risk3Note`, `Risk4Answer`, `Risk4Level`, `Risk4Note`, `Risk5Answer`, `Risk5Level`, `Risk5Note`, `Risk6Answer`, `Risk6Level`, `Risk6Note`, `Risk7Answer`, `Risk7Level`, `Risk7Note`, `AdditionalComment`, `Status`, `AssignedTo`, `StaffNotes`

## Power Automate flows

Create one HTTP-triggered flow for contact enquiries and one for referrals. For each flow:

1. Accept a JSON request from the backend.
2. Reject requests whose `X-Darling-Daughters-Secret` header does not match the flow secret.
3. Add a row to the matching Excel table.
4. Send an email to `hello@darlingdaughterscare.com.au`.
5. Return success only after the Excel and email actions succeed.
6. Configure retries and an administrator alert for exhausted failures.

The request contains `schemaVersion`, `submissionType`, `reference`, `receivedAt`, `notificationEmail`, `excelTable`, `source`, `data` and `excelData`.

Use `excelData` when adding workbook rows. It contains formula-safe versions of user-entered text. Use `data` only for approved email content. For referrals, join `excelData.services` into a comma-separated value and map the seven objects in `excelData.risks` to the corresponding risk columns.

## Email content

Contact notification emails may include all contact fields. Referral emails should contain the reference, participant name, referrer details, requested services and a link to the protected SharePoint location. Avoid placing full health, behavioural and risk notes into ordinary email unless explicitly approved.

## Hosting variables

Set the HTTP trigger URLs as `CONTACT_POWER_AUTOMATE_URL` and `REFERRAL_POWER_AUTOMATE_URL`. Set the same long random secret in `POWER_AUTOMATE_SHARED_SECRET` and both flows. Set `ALLOWED_ORIGINS` to the final public website origins.

Never commit live flow URLs, Microsoft credentials or the shared secret to Git.