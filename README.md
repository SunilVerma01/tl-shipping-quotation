# Shipping Quotation Manager

A browser-based shipping quotation manager for creating, calculating, sharing, and
tracking freight quotations. All application data is stored locally in the
browser; no backend or database is used.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run lint`,
`npx tsc --noEmit`, and `npm run build` to validate the project.

## Features

- Dashboard with quotation totals, status counts, and recent quotations.
- Create, edit, duplicate, search, filter, and delete quotations.
- FCL, LCL, Air, and hazardous shipment details with charge and GST
  calculations.
- PDF preview, download, print, and email/WhatsApp sharing workflows.
- Company details, currencies, exchange rates, quotation defaults, and PDF
  layout preferences.
- JSON export/import for backing up and restoring browser data.

## Local data and backups

Quotations, company details, currencies, and application preferences are saved
in the browser's LocalStorage. Clearing browser data removes these records.
Use **Settings → Data Backup** to export or restore a JSON backup; keep exported
files in a safe location.

Email and WhatsApp sharing prepare a message and PDF for the user's device. The
user may need to attach the downloaded PDF manually, depending on browser and
device support.
