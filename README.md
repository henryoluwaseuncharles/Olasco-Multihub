# Olasco Multi Hub

Next.js app for **Olasco Multi Hub** (Ogbomoso delivery service) with a mobile-first customer experience and an admin office, backed by **Firebase (Firestore and Storage)** and deployed with **Firebase App Hosting**.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Firebase Firestore and Storage** (via the Firebase Admin SDK) for data and catalog images
- Server Components/Server Actions for admin, WhatsApp handoff for customer requests
- **Vercel** for deployment (Firebase App Hosting config is also included for a future Blaze upgrade)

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
Vendor and appliance images are uploaded from the admin device to Firebase Storage.

Create and enable a Firebase Storage bucket, then set `FIREBASE_STORAGE_BUCKET` to its bucket name. The service account needs permission to write objects to that bucket. Creating a Storage bucket may require upgrading the Firebase project billing plan.

Configuration is done with environment variables (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `OLASCO_SECRET` | Signs the admin session cookie. **Required in production** (min 16 chars). |
| `OLASCO_SEED_DEMO` | Set to `"false"` to skip seeding demo orders on a fresh database. |
| `FIREBASE_SERVICE_ACCOUNT` | The **entire service-account JSON** as one variable (easiest on Vercel). |
| `FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` | Service-account credentials as separate variables (alternative to the JSON above). |
| `FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket name used for admin-uploaded catalog images. |
| `GOOGLE_APPLICATION_CREDENTIALS` | Path to a service-account JSON (local development). |
| `FIRESTORE_EMULATOR_HOST` | Point at the local Firestore emulator (e.g. `127.0.0.1:8080`) to develop without a real project. |

Credential resolution order: `FIREBASE_SERVICE_ACCOUNT` JSON → the three separate variables → `GOOGLE_APPLICATION_CREDENTIALS` → Application Default Credentials. On App Hosting, ADC is provided automatically, so **no keys are needed in production**.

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
- **Default PIN:** `1234` (can be changed in Settings).
- Manage orders, vendors/menus, products, customers, and settings. Orders are grouped by Ogbomoso date. Demo orders/data are seeded on first run.
- Admins can choose vendor and appliance images from their device. Images must be JPG, PNG, or WebP and 4 MB or smaller.
- Customers can install Olasco from the home-page **Download app** button when the site is served over HTTPS. On iPhone/iPad, use Safari's Share menu and choose **Add to Home Screen**.

## Deploy to Vercel + Firestore (free)

Firestore works on the **free Spark plan**. Only the hosting needs a server, so the app deploys to **Vercel** while Firebase stays as the database.

1. **Enable Firestore** in the Firebase console (Native mode). Stay on Spark.
2. **Create a service account key:** Firebase console → Project settings → **Service accounts** → **Generate new private key**. The downloaded JSON has `project_id`, `client_email` and `private_key`.
3. **Deploy the Firestore rules** (deny all direct client access — the Admin SDK bypasses them):
   ```bash
   firebase deploy --only firestore:rules
   ```
4. **Import the repo into Vercel:** [vercel.com/new](https://vercel.com/new) → import `Master-Henry/Olasco-Multihub`. Vercel auto-detects Next.js; keep the default build settings.
5. **Add environment variables** in Vercel (Project → Settings → Environment Variables):

   | Key | Value |
   | --- | --- |
   | `FIREBASE_SERVICE_ACCOUNT` | Paste the **entire contents** of the downloaded JSON file as the value. |
   | `FIREBASE_STORAGE_BUCKET` | The name of the Firebase Storage bucket enabled for this project. |
   | `OLASCO_SECRET` | a random 32-byte hex string (see below) |
   | `OLASCO_SEED_DEMO` | `true` |

   (You can alternatively set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` separately.)

6. **Deploy.** Every push to `main` redeploys automatically. Add your custom domain under Project → Settings → Domains (free SSL).

Generate the admin secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> `FIREBASE_PRIVATE_KEY` only needs its newlines escaped as `\n` if your tooling collapses them; the app converts `\n` back to real newlines automatically.

### Optional: Firebase App Hosting (needs Blaze)

If you later upgrade to the **Blaze** plan, the repo is already configured for Firebase App Hosting:

```bash
firebase apphosting:secrets:set OLASCO_SECRET
firebase deploy
```

Set `FIREBASE_STORAGE_BUCKET` in the `env` section of `apphosting.yaml`. `apphosting.yaml` sets the Cloud Run sizing and secrets, and `firebase.json` defines the `olasco-multihub` backend. Grant the runtime service account Firestore access:

```bash
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:firebase-app-hosting-compute@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/datastore.user"
```

Configuration files:

- `apphosting.yaml` – Cloud Run sizing and environment/secrets for App Hosting.
- `firebase.json` / `.firebaserc` – App Hosting backend, Firestore rules and indexes.
- `firestore.rules` – denies all direct client access (the Admin SDK bypasses rules).

## Notes

- Fonts use **Arial** across the app.
- Every page renders on demand (`dynamic = "force-dynamic"`) because it reads live Firestore data.
- Because orders are sent via WhatsApp, in-app customer order tracking pages are not part of the customer flow.
