# Google Sheet structure

| Tab | Purpose |
|---|---|
| `Sheet1` | All sales (synced by the app) |
| `Users` | Login IDs |
| `Audit Log` | Previous and new entry for every edit or delete |
| `Products` | Product names with UQC |

## Sheet1 (sales), row 1 is the header

A Entry no. · B Date · C Customer name · D Product · E Quantity · F Unit price (INR) · G Total (INR) · H Channel · I Notes · J ID · K Created · L Updated · M Mobile · N Cash received (INR) · O UPI received (INR) · P Balance (INR) · Q UQC · R Address

Do not edit the ID column. The app rewrites this tab from its data on every sync.

## Users

Login ID · Name · Password (plain text or SHA-256 hash) · Role (`admin` or `user`) · Active (`Yes`/`No`) · Created

Logins added in the app store `SHA-256(lowercase(loginId) + ":" + password)`. A plain-text password typed directly in the sheet is also accepted.

## Audit Log

Date & time · Changed by · Action (Edited/Deleted) · Entry no. · What changed · Previous entry · New entry · Sale ID

## Products

Product name · UQC (GST unit code such as PCS, NOS, KGS) · Active (`Yes`/`No`)
