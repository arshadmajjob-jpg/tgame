# Build the Android APK (phones and tablets)

The Android app is a Capacitor wrapper that opens your **live website** (the full app with Neon login and backups) inside a native shell with camera permission.

1. Deploy the website first (Vercel or Render) and note its address, e.g. `https://your-app.vercel.app`. Make sure `DATABASE_URL` is set there and `https://your-app.vercel.app/api/health` shows `"ok":true`.
2. Push this repository to GitHub.
3. In GitHub open **Actions → Build Android APK → Run workflow**, then download the **table-champions-apk** artifact (`app-debug.apk`).
4. Install the APK on the tablet/phone. The first screen asks for the **server address**. Type your live address, press **Test connection**, then **Save and start playing**.
5. To change servers later, tap **Change server** in the app's top bar. No rebuild is needed.

Local build (optional, needs Android Studio + JDK 21):

```bash
npx cap sync android
cd android && ./gradlew assembleDebug
```

The APK is at `android/app/build/outputs/apk/debug/app-debug.apk`. For Google Play, create a signed release build in Android Studio (Build → Generate Signed App Bundle).

# Deploy Table Champions

This is a full-stack Next.js application, not a static HTML export. It can run on Vercel, Render (Docker), or a Docker VPS. The database connection is initialized lazily, so a production build does not require `DATABASE_URL`; the first real API query does.

## Vercel (recommended for your current deployment)

1. Push the repository to GitHub. `.env` and `.neon` are ignored by Vercel and must not be uploaded.
2. In Vercel, choose **Add New → Project → Import Git Repository** and select this repository.
3. Keep the detected Next.js framework and the included `vercel.json` build/install commands.
4. Open **Project Settings → Environment Variables** and add:
   - `DATABASE_URL` = your Neon **direct** connection string (the host without `-pooler`), including `sslmode=require&channel_binding=require`.
   - `NEXT_TELEMETRY_DISABLED` = `1` (optional; also present in `vercel.json`).
5. Redeploy. The build will pass even if the variable is temporarily absent, but API routes and `/api/health` need the variable at runtime.
6. Verify `https://YOUR-APP.vercel.app/api/health` returns `{"ok":true,"database":"connected"}`.

The included `src/db/index.ts` uses lazy proxies for `Pool` and Drizzle. This specifically fixes Vercel’s `Failed to collect configuration for /api/players` / `DATABASE_URL is required` build error.

## Render Web Service (Docker)

The recommended alternative is **Render Web Service (Docker)**. It runs the complete Next.js server, API routes, login, camera pages, backups and the existing Neon PostgreSQL database. Do **not** deploy this project as a static site.

### Option 1 — Render Blueprint (easiest)

1. Create a GitHub repository and push this project to it. The `.env` file is intentionally ignored and must **not** be uploaded.
2. Sign in at <https://dashboard.render.com/>.
3. Choose **New → Blueprint** and connect the repository.
4. Render detects `render.yaml` and shows a service named **table-champions**.
5. When prompted for `DATABASE_URL`, paste your Neon **direct** connection string (the host without `-pooler`). Keep `sslmode=require&channel_binding=require` in the URL.
6. Click **Apply / Deploy Blueprint** and wait for the Docker build.
7. Open the generated `https://table-champions.onrender.com` address. If that name is taken, Render will show your unique address instead.
8. Check `https://YOUR-ADDRESS/api/health`. It must return:

   ```json
   {"ok":true,"database":"connected"}
   ```

Render provides HTTPS automatically, so the browser camera can request permission. Future pushes to the connected branch deploy automatically.

### Free-plan note

Render free instances may sleep after inactivity. The first visit after sleeping can take roughly a minute while the server starts. Upgrade the instance if you need always-on school use.

## Option 2 — Render manual Docker service

If Blueprint is unavailable:

1. Choose **New → Web Service** and connect the repository.
2. Select **Docker** as the runtime (not Static Site).
3. Use `Dockerfile` in the repository root.
4. Set the health-check path to `/api/health`.
5. Add environment variables:
   - `DATABASE_URL` = your Neon direct connection string
   - `NODE_ENV` = `production`
   - `NEXT_TELEMETRY_DISABLED` = `1`
6. Deploy. The container listens on `0.0.0.0` and uses Render's `PORT` automatically.

## Option 3 — Any Docker host / VPS

Build and run the same production image:

```bash
docker build -t table-champions .
docker run -p 3000:3000 \
  -e DATABASE_URL="YOUR_NEON_DIRECT_CONNECTION_STRING" \
  table-champions
```

Then open `http://localhost:3000`. For a public website, put the container behind Caddy or Nginx with HTTPS.

## Common deployment errors

| Error or symptom | Fix |
| --- | --- |
| `DATABASE_URL is required` during startup | Add `DATABASE_URL` in the host's Environment settings, then redeploy. The dummy build-only value is deliberately not included in the runtime image. |
| `column photo does not exist` | The app bootstrap upgrades the older `photo_uri` schema automatically. You can also run `npx drizzle-kit push --force` locally with the Neon `.env`. |
| `password authentication failed` | Recopy the Neon password/connection string; do not surround it with extra spaces. |
| `SSL connection is required` | Keep `sslmode=require&channel_binding=require` in `DATABASE_URL`. |
| Camera button cannot start | Use the generated HTTPS address, allow browser camera permission, and check that no other app is using the camera. |
| Site works but winners/health do not | Check `/api/health` and confirm that Neon allows connections from the hosting provider. |
| Vercel static/export error | This is a full-stack Next.js app, not a static export. Use this Docker deployment instead. |

## Offline alternative

If you only need the single-player local edition, `public/table-champions.html` can be hosted on any static host. It does not include Neon accounts or cloud scores, so it is not a replacement for the full deployment.
