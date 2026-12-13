# DOI GHOR (দই ঘর) — Artisanal Yogurt Shop

Welcome to **DOI GHOR (দই ঘর)**, a bilingual (Bangla & English) artisanal yogurt shop web application built with **Next.js 15 (App Router)**, **Tailwind CSS**, **Firebase Firestore**, **Cloudflare R2**, and **Google OAuth 2.0**.

---

## Quick Start (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Configure your credentials in .env.local (copied from .env.example)
#    Leave Firebase / R2 / Google OAuth empty to run immediately with local fallback

# 3. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to explore the store.

---

## Demo Credentials

You can test both member and administrator workflows using the pre-configured accounts (or 1-click demo login buttons on `/membership` and `/admin`):

* **Member Account**:
  * Email: `member@doighor.com`
  * Password: `member123`
  * Perks: Gold membership tier (10% discount), automatic loyalty point accumulation, order history tracking.

* **Administrator Account**:
  * Email: `admin@doighor.com`
  * Password: `admin123`
  * Perks: Access to `/admin` dashboard to add/edit Doi variants, upload photos to Cloudflare R2, and update customer order statuses.

---

## Environment Configuration (`.env.local`)

All cloud integrations are configured via `.env.local` (a template is in `.env.example`):

### 1. Firebase Firestore (Database)
1. Open [Firebase Console](https://console.firebase.google.com/) -> **Project Settings -> Service Accounts -> Generate new private key**.
2. Set these variables in `.env.local`:
   ```env
   FIREBASE_PROJECT_ID=your-firebase-project-id
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```
3. On the first request, `src/lib/db.ts` automatically seeds `products` and `users` collections into Firestore if they are empty. If left blank, it falls back seamlessly to `data/db.json`.

### 2. Cloudflare R2 Bucket (Product Image Storage)
1. Open **Cloudflare Dashboard -> R2 Object Storage**, create a bucket (e.g. `doi-ghor-media`), enable Public Access (`r2.dev` or custom domain), and create an R2 API Token with Object Read & Write permission.
2. Set these variables in `.env.local`:
   ```env
   R2_ACCOUNT_ID=your-cloudflare-account-id
   R2_ACCESS_KEY_ID=your-r2-access-key-id
   R2_SECRET_ACCESS_KEY=your-r2-secret-access-key
   R2_BUCKET_NAME=doi-ghor-media
   R2_PUBLIC_URL=https://pub-xxxxxxxxxxxxxxxx.r2.dev
   ```
3. When configured, uploading photos from `/admin` (`POST /api/upload`) stores images directly in your R2 bucket and saves the public R2 URL on the product. Otherwise, uploads fall back to `public/uploads/`.

### 3. Firebase Google Sign-In (No Client Secret Needed!)
1. Open [Firebase Console](https://console.firebase.google.com/) -> **Authentication -> Sign-in method -> Google -> Enable**.
2. Go to **Project Settings -> General -> Your apps -> Add Web App (`</>`)** and copy the public `apiKey` (and `appId`).
3. Set these variables in `.env.local`:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-web-api-key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   NEXT_PUBLIC_FIREBASE_APP_ID=your-web-app-id
   ADMIN_EMAILS=admin@doighor.com,yourowner@gmail.com
   ```
4. Any Google email listed in `ADMIN_EMAILS` is automatically granted `admin` role when signing in via **"Continue with Google"**.

---

## Payment Gateway Integration (SSLCommerz / bKash / Nagad)

DOI GHOR includes built-in payment flows for Cash on Delivery (`cod`), `bkash`, `nagad`, and `sslcommerz` in `src/app/checkout/page.tsx` and `src/app/api/orders/route.ts`. Configure your merchant keys in `.env.local` when you are ready to switch from demo mode to live payments.
