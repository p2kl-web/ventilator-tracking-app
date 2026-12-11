# Ventilator Tracking App — Hospital Equipment Tracking

A web app that tracks every ventilator in a hospital in real time: which ward it is in, which bed is
using it, and whether it is free, on loan or being repaired. The medical-equipment centre lends
ventilators to wards, ward staff attach them to beds, and machines go back to the centre for cleaning.
The app follows each machine through that loop. Built under an MOU with Trang Hospital.

> **Demo version.** This repo is the version entered in competitions. The production deployment was handed
> over to the hospital's IT team.

| | |
|---|---|
| **Role** | Built the web application (school team project) |
| **Period** | 2024 |
| **Users** | Ward staff (use/return machines) and the medical-equipment centre (inventory, loans, repairs) |
| **Stack** | HTML/CSS · JavaScript (ES modules) · Firebase Hosting · Cloud Firestore · Firebase Realtime Database |
| **Awards** | 🥇 Gold Medal + Special Award, IID 2024 (Bali) · 🥉 Bronze Medal, SIIF 2024 (Seoul) |

---

## Poster and presentation

- [Competition poster (SIIF 2024)](readme/Poster%20Ventilator%20App%20SIIF%20%20(A4).pdf)
- [Project presentation](readme/VentilatorApp%20Info.pdf)
- [How the system works (Thai)](readme/ระบบการทำงาน.txt)

---

## Features

### Ward staff
- Log in and see the ward's **bed layout**. Beds that have a ventilator attached are highlighted.
- **Use a machine** by scanning its barcode (or searching the asset code), and **release** it when done.
- Edit the bed layout: colour, size, rotation, font, label, copy, delete and a storage area.
- Get notified when the machine's data is changed from another device.

### Medical-equipment centre (admin)
- Live table of every machine, filterable by ward, brand, model and status.
- Scan a barcode with a handheld scanner to open a machine directly.
- **Borrow / return / send for repair** workflow.
- **Import machines from Excel (.xlsx) or CSV.** Rows with a duplicate code, or a brand/model/ward
  that does not exist, are shown in red, and the upload is blocked until they are fixed.
- Generate and print barcodes (with *Select all*).
- Manage machines, wards, brands, models, users and admins. Records that are still in use cannot be deleted.
- Full **history** of loans, returns, use, release, repairs and deletions, with CSV export.

---

## Architecture

```mermaid
flowchart LR
    W[Ward browser] --> H[Firebase Hosting<br/>static HTML/JS]
    A[Admin browser] --> H
    W <-- onValue live updates --> R[(Realtime Database<br/>machine status)]
    A <-- live updates --> R
    W --> F[(Cloud Firestore<br/>users, wards, beds,<br/>brands, history)]
    A --> F
```

- **No custom server.** The pages call Firebase directly through one module, `public/database/fire.js`
  (32 exported read/write helpers), so every page uses the same data access code.
- **Two databases, chosen per job.** Machine status changes constantly and has to appear on every screen
  at once, so it lives in the **Realtime Database** and pages subscribe with `onValue`.
  Slower-changing reference data and the history log live in **Firestore**.

### Data model (simplified)

| Store | Collection / path | Purpose |
|---|---|---|
| Realtime DB | `machine/<id>` | current status, ward, bed, brand/model of each ventilator |
| Firestore | `user`, `admins` | ward and admin accounts |
| Firestore | `ward`, `bed` | wards and the bed layout of each ward |
| Firestore | `brand` | brands and their models |
| Firestore | `his` | history log: date, time, who, action, machine |

---

## Engineering highlights

### 1. Real-time sync across wards
When a nurse attaches a ventilator in one ward, the admin table and every other open screen update
immediately, with no refresh and no polling. Splitting live status (Realtime DB) from records (Firestore)
kept the live listeners small and cheap.

### 2. Safe bulk import
Hospitals register machines in spreadsheets, so the admin can import an Excel/CSV file. Each row is
validated before anything is written: duplicate codes in the file, duplicates already in the database,
and unknown brand/model/ward values are all flagged per cell. Nothing is uploaded until the file is clean,
so bad rows never reach the database.

### 3. Barcode workflow
Every machine gets a printable barcode (JsBarcode). Staff can scan it to use or return a machine, which is
faster and causes fewer mistakes than typing asset codes.

---

## Run locally

```bash
npm install            # installs firebase-tools
npx firebase login
npm run serve          # http://localhost:5000
npm run deploy         # deploy to Firebase Hosting
```

To use your own Firebase project, replace the config in `public/database/fire.js` and enable
Firestore, the Realtime Database and Anonymous sign-in.

### Project structure
```
public/
  index.html, login.html      ward pages (bed layout, use / release a machine)
  database/fire.js            all Firebase reads and writes
  admin/
    index.html                machine table, filters, borrow / return / repair
    addmac.html               import machines from Excel or CSV
    barcode.html              generate and print barcodes
    his.html                  history + CSV export
    dbed.html, dbed/          manage users, admins, machines, wards, brands
readme/                       poster, presentation, system description
```

---

## What I learned
- Pick the database for the access pattern: live status and historical records have different needs.
- Validate imports before writing. It is much easier than cleaning bad data afterwards.
- On a busy ward, scanning a barcode is quicker and less error-prone than typing an asset code into a form.
