# Olasco Multi Hub

Next.js app for **Olasco Multi Hub** (Ogbomoso delivery service) with a mobile-first customer experience and an admin office, backed by **Firebase (Firestore)** and deployed with **Firebase App Hosting**.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Firebase Firestore** (via the Firebase Admin SDK) for all data
- Server Components/Server Actions for admin, WhatsApp handoff for customer requests
- **Firebase App Hosting** (Cloud Run) for deployment

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in credentials (see below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the customer app and [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the admin office.

Other scripts:

- `npm run build` – production build
- `npm run start` – start production server

## Data & configuration

All data lives in **Cloud Firestore**. The schema (settings, users, vendors, menu items, products, riders, orders) and demo data are created automatically the first time the app reads data.

Configuration is done with environment variables (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `OLASCO_SECRET` | Signs the admin session cookie. **Required in production** (min 16 chars). |
| `OLASCO_SEED_DEMO` | Set to `"false"` to skip seeding demo orders on a fresh database. |
| `FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` | Service-account credentials for local development. |
| `GOOGLE_APPLICATION_CREDENTIALS` | Path to a service-account JSON (alternative to the three vars above). |
| `FIRESTORE_EMULATOR_HOST` | Point at the local Firestore emulator (e.g. `127.0.0.1:8080`) to develop without a real project. |

Credential resolution order: explicit service-account vars → `GOOGLE_APPLICATION_CREDENTIALS` → Application Default Credentials. On App Hosting, ADC is provided automatically, so **no keys are needed in production**.

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Customer flow (WhatsApp-first)

- **No customer login or accounts.** Customers fill in their details in each form.
- On submit, the app opens WhatsApp to **08071472771** (`wa.me/2348071472771`) with the request/order details prefilled for confirmation.
- Services: **Food Delivery** (`/food`), **Pick up and delivery** (`/parcel`), **Appliance** (`/appliances`) including buying from the catalogue and pick-up-for-me requests.
- Restaurant/vendor cards show images (with emoji fallback). Cart is stored locally in the browser for food checkout.

## Admin office

- Login: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Default PIN:** `1234` (can be changed in Pricing & Settings).
- Manage orders, vendors/menus, products, riders, customers, payments, and settings. Demo orders/data are seeded on first run.

## Deploy to Firebase App Hosting

1. Create a Firebase project and upgrade it to the **Blaze** plan (App Hosting requires pay-as-you-go).
2. Enable **Firestore** (Native mode) in the Firebase console.
3. Put your project ID in `.firebaserc`.
4. Grant the App Hosting runtime service account access to Firestore (it is not granted by default):
   ```bash
   gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
     --member="serviceAccount:firebase-app-hosting-compute@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
     --role="roles/datastore.user"
   ```
5. Create the admin session secret:
   ```bash
   firebase apphosting:secrets:set OLASCO_SECRET
   ```
6. Deploy:
   ```bash
   firebase deploy
   ```
   On the first run, `firebase deploy` creates the App Hosting backend (`olasco-multihub`) defined in `firebase.json`, builds in Cloud Build and rolls out to Cloud Run. You can also connect the GitHub repo in the console for automatic rollouts on push to `main`.

Configuration files:

- `apphosting.yaml` – Cloud Run sizing and environment/secrets for App Hosting.
- `firebase.json` / `.firebaserc` – backend, Firestore rules and indexes.
- `firestore.rules` – denies all direct client access (the Admin SDK bypasses rules).

## Notes

- Fonts use **Arial** across the app.
- Every page renders on demand (`dynamic = "force-dynamic"`) because it reads live Firestore data.
- Because orders are sent via WhatsApp, in-app customer order tracking pages are not part of the customer flow.
