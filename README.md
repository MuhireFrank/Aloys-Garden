# Aloys Garden House – Maison de Passage

A full-stack hospitality website with a functional booking system, secure administration dashboard, MongoDB database and GitHub/Vercel deployment configuration.

## Features

- Premium responsive design with deep blue `#163A5F`, mist blue `#8FA9C4`, ivory `#F7F4EC` and champagne gold `#C6A56A` palette
- Sticky navigation with transparent hero overlay, active indicators and mobile menu
- Public pages: Home, About Us, Rooms & Accommodation, Room Details, Services, Gallery (with lightbox), Appointments, Contact, Privacy Policy
- Four-step booking system with frontend + backend validation, past-date blocking, capacity limits, duplicate and conflict checks, unique booking references, Pending status, optional acknowledgement email and status tracking
- Alternative booking channels: WhatsApp (prefilled message), Instagram, Facebook and Email (prefilled), all configurable in the admin dashboard
- Secure admin dashboard: cookie-based JWT authentication (bcrypt password hashing, protected routes), live statistics, charts, booking management with search/filters/calendar/notes/status actions, room/service/gallery CRUD, contact messages and website settings
- SEO: per-page titles and meta descriptions, Open Graph tags, semantic HTML, sitemap.xml, robots.txt, lazy-loaded images with fallback
- Modular Express MVC backend with rate limiting, centralised error handling and MongoDB Atlas/Mongoose models

## Technology stack

React 18 + Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Framer Motion, React Hook Form, Node.js + Express, MongoDB Atlas + Mongoose, bcryptjs, JSON Web Tokens, Nodemailer (optional), Vercel.

## Project structure

```
aloys-garden-house/
├── frontend/          # React + Vite application
│   ├── public/images/ # Local logo, fallback and Open Graph images
│   └── src/
│       ├── assets/    # Central placeholder image configuration
│       ├── components/# Reusable UI components
│       ├── pages/     # Public pages
│       ├── layouts/   # PublicLayout, AdminLayout
│       ├── admin/     # Dashboard management modules
│       ├── services/  # Axios instance and API endpoints
│       ├── context/   # Auth, Settings, Toast providers
│       ├── hooks/     # SEO and async data hooks
│       └── utils/     # Formatting, labels, constants
├── backend/           # Express MVC API
│   ├── api/index.js   # Vercel serverless entry point
│   ├── config/        # Environment and MongoDB connection
│   ├── controllers/   # Request handlers
│   ├── models/        # Mongoose schemas
│   ├── routes/        # REST routes
│   ├── middleware/    # Auth, rate limits, error handling
│   ├── services/      # Booking rules, availability, email
│   ├── utils/         # AppError, responses, validators
│   ├── scripts/seed.js# Sample data and first administrator
│   └── .env.example
├── shared/placeholderImages.json  # Central photo list (guest photos in frontend/public/images/guest/)
├── vercel.json
└── .gitignore
```

## Local setup

Prerequisites: Node.js 18+ and a MongoDB Atlas cluster (or local MongoDB).

1. Create environment files:

```bash
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
```

2. Edit `backend/.env`:

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | API port (default `5000`) |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `JWT_SECRET` | Yes | Long random secret (32+ characters) |
| `CLIENT_URL` | Yes | Frontend URL, e.g. `http://localhost:5173` |
| `ADMIN_EMAIL` | Yes | First administrator login email |
| `ADMIN_PASSWORD` | Yes | Strong administrator password |
| `ADMIN_NAME` | No | Administrator display name |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | No | Enable booking notification to `ahabonmana@yahoo.fr` and customer acknowledgement when configured |

3. Install dependencies and seed sample content + the first administrator:

```bash
npm run install:all
npm run seed
```

4. Start both servers:

```bash
npm run dev
```

- Website: http://localhost:5173
- API: http://localhost:5000/api/health
- Administration login: http://localhost:5173/admin/login

### Important notes

- Room and service names/descriptions created by the seed script are **sample data** and are clearly labelled; replace them using the admin dashboard. Gallery photographs are your own photos.
- Business contact details are preconfigured as `ahabonmana@yahoo.fr` and WhatsApp `+19592001141`; add your address, reception hours and social links in **Admin → Website Settings**.
- Your photographs are stored in `frontend/public/images/guest/` and referenced centrally in `shared/placeholderImages.json`; you can also replace them in **Admin → Website Settings** or **Admin → Gallery**.
- A submitted booking is always `Pending`; it becomes a reservation only after management sets it to `Confirmed`.
- External channel messages are reviewed by management and are not automatically stored in the database.

## API overview (Postman)

Base URL: `http://localhost:5000/api`

Public:
- `GET /health`
- `GET /settings`
- `GET /rooms`, `GET /rooms/:id`
- `GET /services`
- `GET /gallery`
- `POST /bookings`, `POST /bookings/track`
- `POST /contact`

Protected (requires `adminToken` httpOnly cookie from `POST /auth/login`):
- `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`
- `GET /dashboard`
- `GET /bookings`, `GET /bookings/:id`, `PATCH /bookings/:id/status`, `PATCH /bookings/:id/notes`, `DELETE /bookings/:id`
- `GET /rooms/admin/all`, `POST /rooms`, `PUT /rooms/:id`, `DELETE /rooms/:id`
- `GET /services/admin/all`, `POST /services`, `PUT /services/:id`, `DELETE /services/:id`
- `GET /gallery/admin/all`, `POST /gallery`, `PUT /gallery/:id`, `DELETE /gallery/:id`
- `GET /contact`, `PATCH /contact/:id/read`, `DELETE /contact/:id`
- `GET /settings/admin`, `PUT /settings`

## GitHub deployment

```bash
cd "aloys-garden-house"
git init
git add .
git commit -m "Initial commit: Aloys Garden House full-stack hospitality website"
git branch -M main
git remote add origin https://github.com/<your-username>/aloys-garden-house.git
git push -u origin main
```

`node_modules`, build output and `.env` files are excluded by `.gitignore`. Never commit credentials.

## Vercel deployment

1. Import the GitHub repository in Vercel (Framework preset: Other; Root Directory: repository root). `vercel.json` defines the frontend static build and the `backend/api/index.js` serverless function, with `/api/*` rewritten to the serverless function and all other routes rewritten to `index.html` for React Router.
2. Add Production environment variables in Vercel: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=https://<your-domain>.vercel.app`, plus optional `SMTP_*` variables. The frontend uses relative `/api` URLs, so `VITE_API_URL` is not required on Vercel.
3. Deploy and open `/admin/login`, then sign in with the administrator created by `npm run seed` (run the seed against the same MongoDB Atlas database).
4. Test booking submission, status tracking, contact form and all dashboard actions on the deployed site.

Because the Express backend runs as a Vercel serverless function (`backend/api/index.js`) with cached Mongoose connections, a continuously running Express server is not required.
