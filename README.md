# Aigis

**One health record, the right eyes on each part of it.**

Aigis is a hospital records platform where a patient's history follows them across hospitals, and every department sees only the part of it that it needs. It has two sides: a **patient portal** and a **hospital workspace** for doctors, nurses, finance staff, emergency teams and admins.

Built as a capstone project.

---

## Contents

- [What it does](#what-it-does)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [Demo walkthrough](#demo-walkthrough)
- [How privacy works](#how-privacy-works)
- [Data model](#data-model)
- [API reference](#api-reference)
- [Troubleshooting](#troubleshooting)
- [Limitations and next steps](#limitations-and-next-steps)

---

## What it does

### Patient side
- Sign up, sign in, and edit a personal profile (allergies, conditions, medications, emergency contact, insurance)
- One timeline of records from every hospital: visits, labs, imaging, prescriptions
- Book appointments with any doctor, choosing department, date and time slot
- View bills and insurance claim status
- See a log of every staff member who opened their chart, including emergency access and the reason given
- Switch off cross-hospital sharing so doctors elsewhere cannot see their history

### Hospital side
| Role | What they can do | What they cannot see |
|---|---|---|
| **Doctor** | Clock in, view schedule and surgeries, open charts of patients in their care, add records, write private notes, schedule surgeries | Charts of patients they have no care relationship with |
| **Nurse** | Clock in, ward board, view allergies, medications and vitals, record vitals | Diagnosis text, billing, other hospitals' records |
| **Finance** | Clock in, billing overview, mark payments, update insurance claims, view insurance details | Anything clinical |
| **Emergency** | Break-glass access to the full cross-hospital history with a written reason | Records marked confidential |
| **Admin** | Create staff accounts, enable or disable users, review the access audit | Clinical charts (goes through clinical roles) |

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Vite, plain CSS (glass, glow, motion) |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JWT, bcrypt password hashing |
| Hardening | Helmet, CORS, login rate limiting |

---

## Project structure

```
aigis/
├── package.json            root scripts
├── server/
│   ├── server.js           app entry, serves the API (and the built client in production)
│   ├── routes.js           all API routes, grouped by role
│   ├── auth.js             JWT check and role guard
│   ├── views.js            role-based projections of a patient chart
│   ├── models.js           Mongoose schemas
│   ├── seed.js             demo data
│   └── .env                your secrets (not committed)
└── client/
    ├── index.html
    └── src/
        ├── App.jsx, main.jsx, auth.jsx, api.js, ui.jsx, styles.css
        └── pages/
            Landing, Auth, Shell,
            Patient, Doctor, Nurse, Finance, ER, Admin, Chart
```

---

## Getting started

### Prerequisites
- Node.js 18 or newer
- A MongoDB database: either a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or MongoDB Community Server running locally

### 1. Install

```bash
npm run install:all
```

### 2. Configure the server

Create `server/.env` (copy `server/.env.example`):

```env
PORT=5000
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=a-long-random-string
CLIENT_ORIGIN=http://localhost:5173
ADMIN_EMAIL=kanwarzen642@gmail.com
ADMIN_PASSWORD=choose-a-password
```

`MONGO_URI` examples:

```
# Atlas
mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/aigis?retryWrites=true&w=majority

# Local
mongodb://127.0.0.1:27017/aigis
```

Use `aigis` as the database name so it stays separate from any other project on the same cluster. In Atlas, also add your IP (or `0.0.0.0/0` for a demo) under **Network Access**.

### 3. Run

Open two terminals in the project root.

```bash
# Terminal 1: API on http://localhost:5000
npm run server

# Terminal 2: web app on http://localhost:5173
npm run client
```

The first start seeds demo data automatically. Reset it at any time with:

```bash
npm run seed
```

### Production build

```bash
npm run build
npm start --prefix server
```

Express serves the built client from `client/dist`, so everything runs from one port.

---

## Demo accounts

All demo accounts use the password **`Aigis@2026`** unless you set `ADMIN_PASSWORD`.

| Account | Email | Notes |
|---|---|---|
| **Admin (every role)** | `kanwarzen642@gmail.com` | Uses `ADMIN_PASSWORD`. Role switcher at the top lets you act as Patient, Doctor, Nurse, Finance, Emergency or Admin |
| Doctor, Neurology | `meera.rao@aigis.demo` | Aigis City General |
| Doctor, Orthopedics | `arjun.menon@aigis.demo` | Northside Medical Centre |
| Doctor, General Medicine | `sana.iqbal@aigis.demo` | Northside Medical Centre |
| Nurse | `priya.nair@aigis.demo` | Aigis City General |
| Finance | `rohan.das@aigis.demo` | Aigis City General |
| Emergency doctor | `vikram.shah@aigis.demo` | Emergency role |
| Patients | `ananya@`, `rahul@`, `isha@`, `faiz@` + `aigis.demo` | Isha has cross-hospital sharing switched off |

Staff accounts can only be created by an admin. Public signup always creates a patient.

---

## Demo walkthrough

A suggested order for presenting, using the single admin login:

1. **Landing page.** Click through Doctor, Nurse, Finance and Emergency in the "Same patient, a different view" panel.
2. **Patient.** Open *My records* (history from two hospitals), *Appointments* (book a slot), *Profile & privacy* (the sharing switch and access log).
3. **Doctor.** Clock in, open today's schedule, check in a patient, open their chart, add a record with a private note, then mark the visit complete. A bill is created automatically.
4. **Nurse.** Open the ward board, open a patient and compare what is shown against the doctor view. Record vitals.
5. **Finance.** See the new bill, mark it paid and update the insurance claim. Open a patient and show that no clinical data appears.
6. **Emergency.** Search for Isha Kapoor, state an emergency, and unlock her full history. Note the "records not shown" notice for confidential items.
7. **Back to Patient.** Open *Profile & privacy* and show the emergency access, with its reason, in the access log.
8. **Admin.** Review the audit trail and create a new staff account.

---

## How privacy works

Privacy is enforced on the **server**, not just hidden in the interface.

- **Role projection.** `server/views.js` builds a different view of the same patient for each role. Fields a role should not see are never sent.
- **Role header and guard.** Each request carries the role the person is acting as. `auth.js` checks the account actually holds that role, and `as(...)` guards every route.
- **Care relationship.** A doctor opens a chart only if they have an appointment, surgery or authored record with the patient. A nurse needs the patient on their hospital's board.
- **Hospital scoping.** Nurses and finance see data from their own hospital only.
- **Patient controls.** A patient can stop other hospitals from seeing their history. Records can be marked *confidential*, which hides them from everyone except the author and the patient.
- **Private notes.** A doctor's private notes are returned only to the doctor who wrote them, and never to the patient.
- **Break-glass.** Emergency access ignores the sharing preference but requires a written reason. The access is flagged and the patient can read the reason.
- **Audit.** Every staff view of a chart is written to `AccessLog`, visible to the patient and to admins.

---

## Data model

| Collection | Purpose |
|---|---|
| `User` | Every account. Holds roles, hospital, and for patients an Aigis ID (`AIG-xxxxxxxx`), profile and privacy settings |
| `Hospital` | Hospitals in the network |
| `Record` | A clinical entry: consultation, lab, imaging, vitals, procedure, discharge |
| `Appointment` | Booking between a patient and doctor, with a date and slot |
| `Surgery` | Scheduled procedure with surgeon, room and time |
| `Bill` | Charges, payment status and insurance claim status |
| `Shift` | Staff clock-in and clock-out |
| `AccessLog` | Who opened which patient's data, what they saw, and why |

---

## API reference

All routes are under `/api`. Send `Authorization: Bearer <token>` and `X-Role: <role>`.

**Auth**
`POST /auth/signup` · `POST /auth/login` · `GET /auth/me`

**Directory**
`GET /directory/doctors` · `GET /directory/slots?doctor=&date=`

**Patient**
`GET /patient/overview` · `GET|PUT /patient/profile` · `PUT /patient/privacy` · `GET /patient/records` · `GET /patient/access-log` · `GET /patient/bills` · `GET|POST /patient/appointments` · `PATCH /patient/appointments/:id/cancel`

**Staff (shared)**
`POST /staff/clock` · `GET /staff/shift` · `GET /staff/patients/search?q=`

**Doctor**
`GET /doctor/appointments` · `PATCH /doctor/appointments/:id` · `GET|POST /doctor/surgeries` · `GET /doctor/patients` · `GET /doctor/patients/:id` · `POST /doctor/patients/:id/records`

**Nurse**
`GET /nurse/ward` · `GET /nurse/patients/:id` · `POST /nurse/patients/:id/vitals`

**Finance**
`GET /finance/overview` · `GET /finance/bills` · `PATCH /finance/bills/:id` · `GET /finance/patients/:id`

**Emergency**
`POST /er/search` · `POST /er/access`

**Admin**
`GET /admin/overview` · `GET /admin/hospitals` · `GET|POST /admin/users` · `PATCH /admin/users/:id` · `GET /admin/audit`

---

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| `ECONNREFUSED 127.0.0.1:27017` | The server did not read `.env` and fell back to local MongoDB, or local MongoDB is not running. Check that the file is `server/.env` (not `.env.txt`) and that `MONGO_URI` is set |
| `querySrv ENOTFOUND` or `ECONNREFUSED` with an Atlas link | DNS blocks `mongodb+srv`. Try a phone hotspot, or use the non-SRV `mongodb://` link from Atlas |
| `Server selection timed out` | Your IP is not allowed in Atlas **Network Access** |
| `bad auth` | Wrong database username or password. Avoid special characters in the password |
| Admin login fails after changing `ADMIN_PASSWORD` | The admin was seeded earlier. Run `npm run seed` to recreate it |
| Blank page or API errors in the browser | Make sure the server is running on port 5000, since the client proxies `/api` to it |

---

## Limitations and next steps

This is a prototype built for a capstone, not a certified medical system. It uses demo data only and has not been through a compliance review such as HIPAA or India's DPDP Act.

Ideas for the next version:
- Lab, pharmacy and radiology roles with their own limited views
- File and image upload for scans and reports
- Patient consent requests ("Dr. X would like to view your history")
- Email or SMS notifications for appointments and emergency access
- Refresh tokens and two-factor sign-in for staff
- Encryption of sensitive fields at rest
- Automated tests for the role projections
