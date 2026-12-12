# AuthorPosition â€” Author Position Booking

A complete research-publication booking website for selling named author positions in book
chapters and journal papers. The public catalogue shows live availability from MySQL, clients
submit enquiries that hold a position while the editorial desk reviews them, and administrators
manage the catalogue, enquiries, contact messages and website settings from a secure console.

There is **no online payment**. Position prices are shown for transparency, and payment is
discussed directly with the editorial desk only after the manuscript is accepted.

---

## Tech stack

| Layer     | Technology                                                                 |
| --------- | -------------------------------------------------------------------------- |
| Frontend  | React 18, Vite 5, Tailwind CSS 3, React Router 6, Axios, Lucide React       |
| Backend   | Node.js 18+, Express 4, MySQL2, Zod validation, JWT, bcryptjs               |
| Database  | MySQL / MariaDB (XAMPP-friendly), InnoDB, utf8mb4                           |
| Security  | JWT bearer auth, bcrypt password hashing, Helmet, CORS allow-list, rate limits |

Default ports: **frontend `5174`**, **backend `4001`**.

---

## Features

### Public website (exactly four navigation pages)

1. **Home** â€” live catalogue summary, open-position board, latest research titles, publishing routes.
2. **Book Chapters** â€” searchable/filterable cards with book name, indexing, quartile, acceptance
   and publication durations, payment terms, publisher link, position-wise prices and live status.
3. **Research Paper Titles** â€” cards with publication level, issue type, target journal, journal link,
   quartiles, durations, per-position prices and live availability. Filters cover level, quartile,
   issue type and search.
4. **Contact Us** â€” company details, click-to-call, WhatsApp, map link and a validated contact form.

Each listing has a detail page with every author position, its price and status
(**Available / On hold / Filled**). Only available positions can be selected for an enquiry.
Reserved positions stay visible for transparency but cannot be double-booked.

### Enquiry workflow

- Collects full name, email, mobile, WhatsApp, college, department, designation, selected title,
  author position, position price and additional requirements.
- Server generates a unique reference such as `APB-261209-3205`; the success screen shows the
  reference, position, price and pending status and can share it on WhatsApp.
- Statuses: `pending â†’ approved â†’ booked`; pending or approved enquiries can be `rejected`.
- Submitting an enquiry locks the position as `pending` inside a database transaction.
- **Approve** marks the position `booked` and holds it for the client.
- **Reject** releases the position back to `available`.
- **Mark as Booked** confirms an approved booking after offline payment/manuscript milestones.
- Deleting an enquiry releases any position it still holds.
- `SELECT ... FOR UPDATE`, conditional status updates and a unique position-lock column prevent
  concurrent double-booking.

### Admin console

- JWT login with bcrypt hashing and rate limiting; protected routes and automatic 401 sign-out.
- Dashboard: catalogue counts, available/held/booked positions, occupancy rate, enquiry volume
  chart, recent enquiries and contact-message summary.
- Full CRUD for book chapters and research papers, including all five/six author positions and
  their individual prices/availability.
- Inline position availability toggle (Available â†” Booked offline); positions held by active
  enquiries are locked until the enquiry is resolved.
- Enquiry table with status tabs, search, type filter, pagination, detail drawer, status history,
  internal notes, approve/reject/mark-booked/WhatsApp/delete actions and deep links
  (`/admin/enquiries?enquiry=<id>`).
- Contact-message inbox with new/read/replied tracking, detail view, email/WhatsApp reply links
  and deletion.
- Website settings for company/contact details, currency, WhatsApp defaults, homepage copy and
  transparency disclaimers, plus admin password change.

### Transparency

Every listing and the enquiry confirmation state that indexing, quartiles and publication
timelines are publisher-sourced and indicative â€” **not a guarantee of acceptance, publication or
indexing**. No payment is collected online; payment happens after acceptance.

---

## Project structure

```
author-position-booking/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ config/          # env + MySQL pool
â”‚   â”‚   â”œâ”€â”€ controllers/     # public, auth, content, enquiries, messages, settings, dashboard
â”‚   â”‚   â”œâ”€â”€ db/              # schema, auto-init, seed data
â”‚   â”‚   â”œâ”€â”€ middleware/      # auth, validation, rate limits, error handling
â”‚   â”‚   â”œâ”€â”€ routes/          # public, auth, admin API routes
â”‚   â”‚   â”œâ”€â”€ utils/           # enquiry codes, position serialisation, helpers
â”‚   â”‚   â”œâ”€â”€ validators/      # Zod schemas
â”‚   â”‚   â”œâ”€â”€ app.js
â”‚   â”‚   â””â”€â”€ server.js
â”‚   â”œâ”€â”€ .env.example
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ components/      # layout, public cards/detail/enquiry modal, admin tables/forms, UI
â”‚   â”‚   â”œâ”€â”€ context/         # auth, settings, toast
â”‚   â”‚   â”œâ”€â”€ hooks/           # useFetch, document title
â”‚   â”‚   â”œâ”€â”€ lib/             # axios client, constants, formatting
â”‚   â”‚   â”œâ”€â”€ pages/           # public pages + admin pages
â”‚   â”‚   â”œâ”€â”€ App.jsx
â”‚   â”‚   â””â”€â”€ main.jsx
â”‚   â”œâ”€â”€ .env.example
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ package.json             # root convenience scripts
â””â”€â”€ README.md
```

---

## Prerequisites

- **Node.js 18 or newer** (npm included).
- **MySQL 5.7+/MariaDB 10.3+** â€” XAMPP on Windows is supported and assumed by the examples.
- Ports **3306** (MySQL), **4001** (API) and **5174** (web) available.

---

## Quick start (Windows + XAMPP)

### 1. Start MySQL

Open the XAMPP Control Panel and start **MySQL**, or run:

```powershell
Start-Process "C:\xampp\mysql\bin\mysqld.exe" `
  -ArgumentList "--defaults-file=C:\xampp\mysql\bin\my.ini","--standalone" `
  -WorkingDirectory "C:\xampp\mysql\bin" -WindowStyle Hidden
```

### 2. Configure the backend

```powershell
cd "C:\Users\Admin\Desktop\author position"
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` if your MySQL credentials differ. XAMPP defaults (`root` with an empty
password) work out of the box. **Set a long random `JWT_SECRET` and change
`ADMIN_PASSWORD` for any real deployment.**

### 3. Install dependencies

```powershell
npm run install:all
```

### 4. Start both apps

```powershell
npm run dev
```

This runs the API on `http://localhost:4001` and Vite on `http://localhost:5174`.

You can also run them separately:

```powershell
npm run dev:backend    # API only
npm run dev:frontend   # web only
```

### 5. Open the site

- Public website: <http://localhost:5174>
- Admin console: <http://localhost:5174/admin/login>
- API health: <http://localhost:4001/api/health>

### Default administrator

```
Email:    admin@s3przresearch.com
Password: Admin@123
```

These values come from `backend\.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) and are created only when
the `admins` table is empty. Change the password from **Website Settings â†’ Administrator
password** after the first login.

---

## Database behaviour

The backend calls `initializeDatabase()` on every start:

- Creates the database `author_position_booking` if it does not exist.
- Creates every table/index/foreign key with `CREATE TABLE IF NOT EXISTS`.
- Seeds website settings and the initial administrator **only when missing**.
- Seeds demo listings/enquiries once when the catalogue tables are empty and
  `SEED_DEMO_DATA=true`.

Existing data is never deleted on restart. To start with an empty catalogue, set
`SEED_DEMO_DATA=false` in `backend\.env` before the first start. To fully reset during
development, back up any data you need and drop the `author_position_booking` database, then
restart the API.

Tables: `admins`, `book_chapters`, `book_chapter_positions`, `research_papers`,
`research_paper_positions`, `client_enquiries`, `enquiry_status_history`, `contact_messages`,
`website_settings`.

---

## Scripts

| Command                | Description                                             |
| ---------------------- | ------------------------------------------------------- |
| `npm run install:all`  | Install backend and frontend dependencies               |
| `npm run dev`          | Run backend (`nodemon`-style watch) and frontend together |
| `npm run dev:backend`  | Run the API on port 4001                                |
| `npm run dev:frontend` | Run Vite on port 5174                                   |
| `npm start`            | Run the backend only                                    |
| `npm run build`        | Build the frontend for production                       |
| `npm run db:init`      | Create/initialise the schema and seed data manually      |

Backend-only equivalents: `npm --prefix backend start`, `npm --prefix backend run dev`,
`npm --prefix backend run db:init`. Frontend: `npm --prefix frontend run build`,
`npm --prefix frontend run preview`.

---

## API overview

Base URL: `http://localhost:4001/api`

### Public (`/api/public`)

| Method | Endpoint                 | Purpose                                            |
| ------ | ------------------------ | -------------------------------------------------- |
| GET    | `/health` (at `/api/health`) | API + database health                          |
| GET    | `/settings`              | Public website settings                            |
| GET    | `/summary`               | Home-page counts and open positions                |
| GET    | `/book-chapters`         | Published chapters with positions and filters      |
| GET    | `/book-chapters/:id`     | Published chapter detail                           |
| GET    | `/research-papers`       | Published papers with positions and filters        |
| GET    | `/research-papers/:id`   | Published paper detail                             |
| GET    | `/enquiries/:code`       | Public enquiry status by reference                 |
| POST   | `/enquiries`             | Create enquiry and hold a position                 |
| POST   | `/contact`               | Submit contact message                             |

Public list filters include `search`, `page`, `limit` and content-specific filters such as
`indexing`, `level`, `quartile` and `issue_type`.

### Authentication (`/api/admin/auth`)

| Method | Endpoint    | Purpose                          |
| ------ | ----------- | -------------------------------- |
| POST   | `/login`    | Sign in and receive a JWT        |
| GET    | `/me`       | Current administrator            |
| PUT    | `/password` | Change the signed-in password    |

Send the token as `Authorization: Bearer <token>`.

### Admin (`/api/admin`, JWT required)

| Method | Endpoint                                      | Purpose                              |
| ------ | --------------------------------------------- | ------------------------------------ |
| GET    | `/dashboard`                                  | Stats, chart and recent activity     |
| GET/POST | `/book-chapters`                            | List/create chapters                 |
| GET/PUT/DELETE | `/book-chapters/:id`                  | Read/update/delete a chapter         |
| PATCH  | `/book-chapters/:id/positions/:positionId/status` | Toggle position availability     |
| GET/POST | `/research-papers`                          | List/create papers                   |
| GET/PUT/DELETE | `/research-papers/:id`                | Read/update/delete a paper           |
| PATCH  | `/research-papers/:id/positions/:positionId/status` | Toggle position availability     |
| GET    | `/enquiries`                                  | Enquiry list (filters + counts)      |
| GET    | `/enquiries/:id`                              | Enquiry detail + status history      |
| PATCH  | `/enquiries/:id/status`                       | `approve`, `reject` or `booked`      |
| DELETE | `/enquiries/:id`                              | Delete enquiry and release position  |
| GET    | `/messages`                                   | Contact inbox                        |
| GET    | `/messages/:id`                               | Message detail                       |
| PATCH  | `/messages/:id`                               | Mark `read` or `replied`             |
| DELETE | `/messages/:id`                               | Delete message                       |
| GET/PUT | `/settings`                                  | Read/update website settings         |

API responses use `{ data, meta?, message? }`. Validation failures return
`400 { message, errors: [{ field, message }] }`; protected resources return `401` without a valid
JWT.

---

## Booking rules and concurrency

1. The client selects an available position and submits the enquiry.
2. The API opens a transaction, locks the position row with `SELECT ... FOR UPDATE`, verifies it
   is still `available`, then writes the enquiry and updates the position to `pending`.
3. A unique `position_lock_key` (`bcpos:<id>` / `rppos:<id>`) provides a database-level guarantee
   against concurrent duplicate holds.
4. Approval changes the enquiry to `approved` and the position to `booked`; rejection returns the
   position to `available` and clears the lock.
5. Deleting a listing is blocked while pending/approved/booked enquiries reference it.

Position prices are captured on the enquiry (`price_at_enquiry`) so later catalogue price changes
do not alter an existing request.

---

## Configuration

Backend (`backend\.env`):

| Variable | Default | Notes |
| -------- | ------- | ----- |
| `PORT` | `4001` | API port |
| `CORS_ORIGIN` | `http://localhost:5174` | Comma-separated allow-list |
| `DB_HOST` / `DB_PORT` | `127.0.0.1` / `3306` | MySQL connection |
| `DB_USER` / `DB_PASSWORD` | `root` / empty | XAMPP defaults |
| `DB_NAME` | `author_position_booking` | Auto-created |
| `JWT_SECRET` | development value | Replace in production |
| `JWT_EXPIRES_IN` | `8h` | Token lifetime |
| `BCRYPT_ROUNDS` | `10` | Password hashing cost |
| `ADMIN_NAME/EMAIL/PASSWORD` | seeded admin | Applied only when no admin exists |
| `SEED_DEMO_DATA` | `true` | Seed demo content when tables are empty |

Frontend (`frontend\.env`, optional): `VITE_API_BASE_URL=/api` (the default Vite proxy forwards
`/api` to `http://localhost:4001`).

Runtime content (contact details, homepage copy, disclaimers, currency symbol) is edited from
**Admin â†’ Website Settings** and read by the public site from MySQL.

---

## Production notes

- Build the frontend with `npm run build` (output in `frontend/dist`) and serve it from your web
  server or a static host.
- Point the frontend at the API origin with `VITE_API_BASE_URL` if it is not served behind the
  same domain/proxy.
- Use a strong `JWT_SECRET` and a non-default administrator password.
- Restrict `CORS_ORIGIN` to the production site origin.
- Put the API behind HTTPS and a reverse proxy; keep MySQL private.
- The database schema initialises automatically on start, but take regular backups before
  upgrades.

---

## Troubleshooting

| Symptom | Fix |
| ------- | --- |
| `The database is not reachable` / `ECONNREFUSED 127.0.0.1:3306` | Start MySQL in XAMPP; confirm the port and credentials in `backend\.env`. |
| `Port 4001 is already in use` | Stop the process using 4001 or change `PORT`; do not run two API instances. |
| `Port 5174 is already in use` | Stop the other Vite process; Vite will otherwise offer another port. |
| Login returns 401 | Check the seeded credentials, or reset the admin password via the database/env on a fresh install. |
| Empty catalogue but demo content expected | Demo content seeds only when tables are empty and `SEED_DEMO_DATA=true`. Run `npm run db:init` after checking the setting. |
| Browser shows stale admin data | Reload; content pages fetch live data on navigation. Check `/api/health` first. |

---

## License / usage

Private project for AuthorPosition Research Services. Publisher names, indexing details and
timelines remain the property of the respective publishers and must be verified independently.
