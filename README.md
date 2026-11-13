# Olasco Multi Hub

Next.js + SQLite app for **Olasco Multi Hub** (Ogbomoso delivery service) with a mobile-first customer experience and an admin office.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **SQLite** via Node's built-in `node:sqlite` (`DatabaseSync`)
- Server Components/Server Actions for admin, WhatsApp handoff for customer requests

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the customer app and [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the admin office.

Other scripts:

- `npm run build` – production build
- `npm run start` – start production server

## Database & configuration

- **Database file:** `./data/olasco.db` by default. Override with `OLASCO_DB_PATH`.
- **Session secret (admin):** stored in `data/.session-secret` on first run, or set `OLASCO_SECRET`.
- Schema and demo data are created/seeded automatically on first run.

## Customer flow (WhatsApp-first)

- **No customer login or accounts.** Customers fill in their details in each form.
- On submit, the app opens WhatsApp to **08071472771** (`wa.me/2348071472771`) with the request/order details prefilled for confirmation.
- Services: **Food Delivery** (`/food`), **Pick up and delivery** (`/parcel`), **Appliance** (`/appliances`) including buying from the catalogue and pick-up-for-me requests.
- Restaurant/vendor cards show images (with emoji fallback). Cart is stored locally in the browser for food checkout.

## Admin office

- Login: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Default PIN:** `1234` (can be changed in Pricing & Settings).
- Manage orders, vendors/menus, products, riders, customers, payments, and settings. Demo orders/data are seeded on first run.

## Notes

- Fonts use **Arial** across the app.
- Because orders are sent via WhatsApp, in-app customer order tracking pages are not part of the customer flow.
