# Aigis

**One health record. Only the right eyes on each part of it.**

Aigis is a hospital records platform where a patient's history follows them across hospitals, and every department sees only what it needs. It has a **patient portal** and a **hospital workspace** (doctor, nurse, finance, emergency, admin).

Capstone project · React · Express · MongoDB · JWT · bcrypt.js

---

## Quick start

**Prerequisites:** Node.js 18+ and a MongoDB database (free [Atlas](https://www.mongodb.com/atlas) cluster, or local MongoDB).

```bash
# 1. Install everything (root, backend, frontend)
npm run install:all

# 2. Configure the backend
cd backend
copy .env.example .env        # Windows   (macOS/Linux: cp .env.example .env)
#    open backend/.env, paste your MONGO_URI, SAVE the file
cd ..

# 3. Test the database connection (tells you exactly what is wrong if it fails)
npm run check-db

# 4. Run API + web app together
npm run dev
```

Open **http://localhost:5173**. The first start creates the configured administrator and a hospital workspace. Patients register through the app; patient accounts and clinical histories are not preloaded.

Run them separately if you prefer: `npm run backend` and `npm run frontend`.

### Environment variables (`backend/.env`)

| Variable | Purpose |
|---|---|
| `MONGO_URI` | Connection string. Atlas: `mongodb+srv://USER:PASSWORD@cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority`. Local: `mongodb://127.0.0.1:27017` |
| `DB_NAME` | Database name (default `aigis`). Always applied, so Aigis never touches your other projects' databases |
| `JWT_SECRET` | Long random string used to sign login tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `12h`) |
| `BCRYPT_ROUNDS` | Password hashing cost (default `10`) |
| `CLIENT_ORIGIN` | Allowed web origin(s), comma separated (default `http://localhost:5173`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Demo admin created on first run |
| `DNS_SERVERS` | Optional, e.g. `8.8.8.8,1.1.1.1`. Fixes `querySrv` DNS errors with Atlas |

---

## Initial access

The administrator is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`. Use the admin workspace to create staff accounts. Patients create their own accounts through the signup page. `npm run seed -- --reset` resets the database and recreates the administrator and hospital; it does not add patients, appointments, or medical histories. This reset deletes all current Aigis data.

---

## What each role can do

| Role | Can | Cannot see |
|---|---|---|
| **Patient** | Records from every hospital, book appointments, bills, edit personal details, control cross-hospital sharing, see who opened their chart | Doctors' private notes; clinical-summary edits |
| **Doctor** | Clock in, schedule, surgeries, charts of patients in their care, update the clinical summary, add records and private notes | Charts of patients with no care relationship |
| **Nurse** | Schedule and clock shifts, see current IPD admissions and their upcoming appointments, allergies, medications, vitals, medication and hygiene checks | Diagnosis text, billing, other hospitals' records |
| **Reception** | Register IPD admissions, ward and bed, upcoming inpatient treatments, discharge patients | Clinical charts and notes |
| **Finance** | Clock in, billing overview, mark payments, update insurance claims | Anything clinical |
| **Emergency** | Break-glass access to full cross-hospital history (reason required and shown to patient) | Records marked confidential |
| **Admin** | Create staff including reception, manage IPD admissions, enable or disable accounts, audit trail | Clinical charts (opened through clinical roles) |

---

## Project structure

```
aigis/
├── package.json                 root scripts (dev, install:all, seed, check-db, build)
├── backend/
│   ├── .env.example
│   └── src/
│       ├── server.js            entry: load env → connect DB → seed → listen
│       ├── app.js               Express app: middleware, routes, static client
│       ├── config/
│       │   ├── env.js           loads + validates backend/.env (absolute path, clear errors)
│       │   └── db.js            Mongo connection with plain-English failure reasons
│       ├── constants/roles.js
│       ├── models/              Mongoose schemas: User, Hospital, Record, Appointment,
│       │                        Surgery, Bill, Shift, AccessLog
│       ├── middleware/
│       │   ├── auth.js          authenticate (JWT + role) and authorize(...roles)
│       │   ├── careAccess.js    care-relationship checks for doctors and nurses
│       │   ├── rateLimiters.js
│       │   └── errorHandler.js
│       ├── routes/              one router per area, mounted in routes/index.js
│       ├── controllers/         thin request/response handlers
│       ├── services/            business logic: auth, chart (role views), slots, billing,
│       │                        audit, care, shifts, patient, doctor, nurse, finance, admin
│       ├── utils/               ApiError, asyncHandler, jwt, password, validators, dates, ids
│       ├── seed/                demo data (index.js) and CLI (run.js)
│       └── scripts/checkDb.js   connection diagnostic
└── frontend/
    ├── vite.config.js           alias  @ → src
    └── src/
        ├── main.jsx, App.jsx
        ├── config/roles.js      role labels, order, sidebar navigation
        ├── routes/              ProtectedRoute, role → workspace map
        ├── context/             AuthContext, ToastContext
        ├── hooks/               useFetch, useAct
        ├── services/            http client + one API module per backend area
        ├── utils/               format helpers, session storage
        ├── components/          ui/, layout/ (Shell, ClockWidget), chart/ (ChartView, forms)
        ├── pages/               landing/, auth/, patient/, doctor/, nurse/,
        │                        finance/, er/, admin/, shared/
        └── styles/styles.css
```

**Request flow:** `route → authenticate → authorize(role) → (care check) → controller → service → model`.

---

## Authentication and authorization

- **Passwords** are hashed with `bcryptjs` and never returned by the API (`select: false` on the schema).
- **Login** returns a signed JWT. A password change invalidates every older token.
- **Roles:** each request names the role it is acting as (`X-Role`). The server verifies the account really holds that role, then `authorize(...)` guards each router.
- **Care relationship:** a doctor reaches a chart only with an appointment, surgery or authored record for that patient. A nurse needs the patient on their hospital's board.
- **Role projection:** `services/chart.service.js` builds a different view of the same patient per role. Hidden fields are never sent.
- **Patient controls:** switch off cross-hospital sharing; records marked *confidential* are hidden from all staff except the author.
- **Break-glass:** emergency access needs a written reason, is flagged, and the patient can read it.
- **Audit:** every staff view of a chart is stored in `AccessLog`, visible to the patient and to admins.
- **Hardening:** Helmet, CORS allow-list, login rate limiting, input validation, safe error messages (no account enumeration).

---

## API overview

Base path `/api`. Send `Authorization: Bearer <token>` and `X-Role: <role>`. `GET /api/health` reports server and database state.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/signup` · `POST /auth/login` · `GET /auth/me` · `POST /auth/change-password` |
| Directory | `GET /directory/doctors` · `GET /directory/slots?doctor=&date=` |
| Staff | `POST /staff/clock` · `GET /staff/shift` · `GET /staff/patients/search?q=` |
| Patient | `/patient/overview` · `/profile` · `/privacy` · `/records` · `/access-log` · `/bills` · `/appointments` |
| Doctor | `/doctor/appointments` · `/surgeries` · `/patients` · `/patients/:id` · `/patients/:id/records` |
| Nurse | `/nurse/ward` · `/patients/:id` · `/patients/:id/vitals` |
| Finance | `/finance/overview` · `/bills` · `/patients/:id` |
| Emergency | `POST /er/search` · `POST /er/access` |
| Admin | `/admin/overview` · `/users` · `/hospitals` · `/audit` |

---

## Demo script

1. **Landing page:** click through Doctor, Nurse, Finance and Emergency in the "same patient, different view" panel.
2. **Patient:** register an account, complete personal details, book a slot, and review *Profile & privacy* (sharing switch, access log).
3. **Doctor:** clock in, check in a patient, open the chart, update the clinical summary, add an encounter record with a private note, complete the visit (a bill is created automatically).
4. **Reception:** admit a registered patient to IPD, add upcoming treatments, and discharge when appropriate.
5. **Nurse:** schedule a shift, review admitted patients and their upcoming appointments, record shift vitals, medication, and hygiene checks.
6. **Finance:** mark the new bill paid, update the claim, open a patient (no clinical data).
7. **Emergency:** search a patient, state the emergency, unlock their history, note the "records not shown" notice.
8. **Patient again:** emergency access and its reason appear in the access log.
9. **Admin:** audit trail, create staff and reception accounts.

---

## Troubleshooting the database

Run `npm run check-db`. It prints the cause in plain English. Common ones:

| Message | Fix |
|---|---|
| `Could not find ...\.env` | Create `backend/.env` (it must be named exactly `.env`, not `.env.txt`) |
| `MONGO_URI is empty` | Paste your link and **save** the file |
| `MongoDB is not running on this computer` | You are using a local URI. Start the MongoDB service or use an Atlas link |
| `DNS could not resolve the Atlas address` | Add `DNS_SERVERS=8.8.8.8,1.1.1.1` to `.env`, or try a phone hotspot |
| `Could not reach the database in time` | Atlas → Network Access → allow your IP (or `0.0.0.0/0` for a demo) |
| `Atlas rejected the username or password` | Reset the database user's password in Atlas (letters and numbers only) |
| Admin cannot log in after changing `ADMIN_PASSWORD` | The admin already exists. Run `npm run seed` to recreate it |

---

## Limitations and next steps

Prototype with fictional data. It has not been through a compliance review (HIPAA, India's DPDP Act).

Ideas: lab, pharmacy and radiology roles; file and image uploads; patient consent requests; email or SMS notifications; refresh tokens and two-factor sign-in for staff; field-level encryption at rest; automated tests for the role projections.
