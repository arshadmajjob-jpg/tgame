# 🏆 Table Champions — Multiplication & Division Adventure

A colourful, child-friendly maths-tables game built with **Next.js (App Router)**, **PostgreSQL** and **Drizzle ORM**.

Kids register with **Name · Grade · School · Country**, pick a **multiplication table from 1 to 12**, study its
**× and ÷ facts**, then race through four stages — **Bronze → Silver → Gold → Diamond** — earning **points,
medals, stars and collectible badges**, before climbing the **world winners leaderboard**.

---

## 📄 Single-file HTML5 edition

A separate, fully self-contained offline version is included at **`public/table-champions.html`** and linked from the registration page.

- **Open directly:** download or copy that file, then double-click it. The game needs no npm install, internet connection, library or server.
- **Included:** registration card, tables 1–12, multiplication and division study facts, four stages, points and streaks, badges, camera/upload photos, local winners, and JSON export/import.
- **Storage:** progress is saved in the browser's `localStorage` on that device only. Clearing browser data removes it unless you export a backup.
- **Camera note:** some browsers allow camera access from a local file; others require localhost or HTTPS. If needed, run `python -m http.server 8000` inside `public`, then open `http://localhost:8000/table-champions.html`.
- **Not included:** Neon, secure server passwords, cloud backup and world rankings. Those must remain in the Next.js full-stack app; a browser-only HTML file cannot provide them securely.

---

## 🚀 How to run it

### 1. Requirements

| Tool | Version |
| ---- | ------- |
| Node.js | 20+ (22 recommended) |
| PostgreSQL | 14+ running locally |

### 2. Install dependencies

```bash
npm install
```

### 3. Point the app at your database

The connection string lives in `.env` (already filled in for the bundled sandbox):

```env
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/app_db"
# For Neon, paste a direct connection string from the Neon console instead.
# (Use the host without "-pooler" so database role/search_path settings apply consistently.)
# DATABASE_URL="postgresql://USER:PASSWORD@HOST.REGION.aws.neon.tech/DBNAME?sslmode=require&channel_binding=require"
```

Create the database if it does not exist yet:

```bash
createdb app_db        # or: psql -c "CREATE DATABASE app_db;"
```

### 4. Create the tables

Either use the Drizzle CLI (recommended, keeps `src/db/schema.ts` authoritative):

```bash
npx drizzle-kit push
```

…or just start the app — the schema is also created automatically on first use
(`src/db/bootstrap.ts`), so a fresh database works with zero manual steps.

### 5. (Optional) Seed a demo leaderboard

```bash
psql postgresql://postgres:postgres@127.0.0.1:5432/app_db -f scripts/seed.sql
```

This adds 10 friendly champions so the winners list is not empty on the first visit.

### 6. Start the dev server

```bash
npm run dev
```

Open **http://localhost:3000** 🎉

### 7. Production build

```bash
npm run build
npm start
```

### ☁ Deploy to Vercel or Render

Vercel configuration is included in **`vercel.json`** and **`.vercelignore`**. Add your Neon `DATABASE_URL` under Vercel’s **Environment Variables** before deploying; the lazy database connection allows the build itself to run without that variable. A production **`Dockerfile`** and **`render.yaml`** Blueprint are also included for **Render**. See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for complete Vercel/Render instructions, manual Docker commands, HTTPS/camera notes and troubleshooting. Do not deploy the full app as a static site.

---

## 🎮 How the game works

| Step | Screen | What happens |
| ---- | ------ | ------------ |
| 1 | `/` | Register: name, grade, school, country + avatar picker |
| 2 | `/hub` | Choose a table 1–12 → see the three stages + Diamond Blitz |
| 3 | `/study/4` | Study mode: full × ladder and matching ÷ facts, read aloud, +5 bonus points |
| 4 | `/play?table=4&stage=bronze` | Play the stage: countdown, timer, streak, live points |
| 5 | result screen | Medal + stars + points, new badges, review of every answer |
| 6 | `/leaderboard` | Podium (top 3) + full world ranking, filterable by country |
| 7 | `/badges` | Badge case with all 20 badges and tiers |
| 8 | `/me` | Report card, Photo Studio, mastery map, recent rounds |
| 9 | `/login` | Log in with username and password |
| 10 | `/backup` | Automatic server backup, export and restore |

### 📷 Profile photos & camera

- During registration, or in **Me → Photo Studio**, choose **Open camera**, **Upload photo**, or a cartoon buddy.
- The live camera uses the browser's `getUserMedia` API. Allow camera permission when asked, then press **Take photo**. Use **Switch camera** to move between front and rear cameras on phones.
- Camera access requires **HTTPS** in production (or `http://localhost` during development). Uploading still works if camera permission is unavailable.
- Photos are centre-cropped and compressed to a **480 × 480 JPEG** in the browser before being saved to PostgreSQL, keeping uploads small.
- Only the signed-in owner can update their picture. Real photos are shown on their own card/header and included in private backups; public winner listings continue to use cartoon avatars for child privacy.
- The camera stream stops immediately after capture, closing the preview, or leaving the page—even if a permission request is still pending.

### 🔐 Accounts & passwords

| Rule | Detail |
| ---- | ------ |
| Username | 3–24 chars (letters, numbers, `.` `_` `-`), must be unique |
| Password | At least 6 characters, with at least one letter **and** one number |
| Storage | Passwords are hashed with **scrypt** (Node built-in) + a random salt — never plain text |
| Session | A random 256-bit token is stored (hashed) in the `sessions` table for 60 days |
| Guest mode | Playing without signing in still works; it just isn't backed up to the server |

Demo accounts (created by `scripts/seed.sql`) — password for all of them is `champion123`:

`meera` · `leo` · `amara` · `yuki` · `sofia` · `omar` · `grace` · `kai` · `priya` · `mateo`

### ☁ Cloud backup (like Google Drive for your score)

Everything lives **on the server**, never in the browser:

1. **Live sync** — every finished round is scored server-side, your totals are updated and a full
   snapshot (points, medals, stars, badges, round history) is written to the `backups` table
   straight afterwards.
2. **Sign in anywhere** — log in on a school tablet, a phone or a home PC and all your progress is
   already waiting for you.
3. **Export a file** — `☁ Backup → Download .json file` saves a full copy you can drop into
   Google Drive, Dropbox, OneDrive or email to yourself.
4. **Copy a backup code** — `☁ Backup → Copy backup code` gives a short `TC1:…` string you can paste
   into WhatsApp, a note or a Drive doc.
5. **Restore** — `☁ Backup → Restore my points` and paste the code (or the file contents) to roll the
   score back to that moment.

### Stages

| Stage | Questions | Time each | Scope | Input | Multiplier |
| ----- | --------- | --------- | ----- | ----- | ---------- |
| 🥉 Bronze Trail | 10 | 25s | one table | tap answer | 1× |
| 🥈 Silver Split | 10 | 25s | one table | tap answer | 1.5× |
| 🥇 Gold Mixer | 12 | 18s | one table | tap answer | 2× |
| 💎 Diamond Blitz | 15 | 14s | **tables 1–12** | type answer | 3× |

### Scoring

```
points per correct answer = (10 + speed bonus ≤ 8 + streak bonus ≤ 12) × stage multiplier
```

| Accuracy | Medal | Stars |
| -------- | ----- | ----- |
| 100% | 💎 Diamond | 3 |
| ≥ 85% | 🥇 Gold | 2–3 |
| ≥ 65% | 🥈 Silver | 1–2 |
| ≥ 40% | 🥉 Bronze | 0–1 |
| < 40% | ✦ Practice Star | 0 |

### Badges (20)

First Steps · Bookworm · On A Roll · Streak Star · Sharp Shooter · Speed Demon ·
Comeback Kid · Table Tamer · Bronze Hoarder · Marathon Player · Quiz Legend ·
Multiply Master · Divide Hero · Gold Collector · Diamond Miner · Point Collector ·
Point Tycoon · Point Dragon · Table Champion · Globe Trotter

Tiers: **Common → Rare → Epic → Legendary**.

---

## 📱 "Mobile app"

This build is a **responsive web app**, so it already behaves like a game on any phone
(bottom tab bar on mobile, wide layout on desktop) and can be installed to the home
screen as a PWA.

To ship it to the **Play Store / App Store**, wrap this exact codebase with
**Capacitor**:

```bash
npm install @capacitor/core @capacitor/cli
npx cap init "Table Champions" com.school.tablechampions --web-dir=.next
npx cap add android   # and/or: npx cap add ios
npx cap sync
npx cap open android
```

For a true native rewrite, port the screens to **React Native** and reuse the same
`/api/runs`, `/api/players` and `/api/leaderboard` endpoints — all the scoring,
medal and badge logic lives in `src/lib/`.

---

## 📁 Project structure

```
src/
├── app/
│   ├── page.tsx                 # Registration
│   ├── hub/page.tsx             # Table + stage picker
│   ├── study/[table]/page.tsx   # Study × and ÷
│   ├── play/page.tsx            # Quiz (server wrapper)
│   ├── leaderboard/page.tsx     # Top winners
│   ├── badges/page.tsx          # Badge case
│   ├── me/page.tsx              # Player report card
│   ├── ideas/page.tsx           # Design notes & mockups
│   └── api/                     # REST endpoints
│       ├── players/route.ts
│       ├── players/[id]/route.ts
│       ├── runs/route.ts
│       └── leaderboard/route.ts
├── components/
│   ├── Game.tsx                 # Quiz engine (timer, streak, scoring)
│   ├── Shell.tsx                # App chrome + nav
│   ├── Confetti.tsx             # Canvas celebration
│   └── Icons.tsx                # SVG icons + mascot avatars
├── db/
│   ├── schema.ts                # Drizzle tables
│   ├── bootstrap.ts             # Auto CREATE TABLE IF NOT EXISTS
│   └── index.ts                 # Pool + drizzle client
└── lib/
    ├── game.ts                  # Stages, medals, tables, countries
    ├── questions.ts             # Question generator + distractors
    ├── scoring.ts               # Points, accuracy, medal rules
    ├── badges.ts                # 20 badge definitions
    ├── server.ts                # DB queries + badge engine
    ├── session.ts               # localStorage player session
    └── sound.ts                 # WebAudio sound effects
```

---

## 🗄️ API

| Method | Endpoint | Purpose |
| ------ | -------- | ------- |
| `POST` | `/api/players` | Register a player card (username + password) → returns a session token |
| `POST` | `/api/auth/login` | Log in with username + password → returns a session token |
| `POST` | `/api/auth/logout` | Invalidate the current session token |
| `GET` | `/api/auth/session` | Who am I? (send `Authorization: Bearer <token>`) |
| `GET` | `/api/players/:id` | Profile, progress, badges, recent rounds, rank |
| `DELETE` | `/api/players/:id` | Reset a player's progress |
| `POST` | `/api/runs` | Save a study visit or a finished quiz round (server-side scoring + auto backup) |
| `GET` | `/api/backups` | List the player's backups on the server |
| `POST` | `/api/backups` | Create a backup snapshot right now |
| `GET` | `/api/backups/export?format=file` | Download the full backup as a `.json` file |
| `GET` | `/api/backups/export?format=code` | Get the backup as a short `TC1:…` code |
| `POST` | `/api/backups/import` | Restore a backup from a code or file contents |
| `GET` | `/api/leaderboard?limit=25` | World ranking |
| `GET` | `/api/health` | Health check |

All scoring is re-computed **server-side**, so points cannot be forged from the browser.

---

## 💡 Ideas for the next version

See **`/ideas`** in the app (it also shows the concept mockups) for the full list:
Time Attack, True/False lightning, Daily challenge, Boss battle, Two-player race,
Table bingo, teacher dashboard, PWA offline mode, localisation, spaced repetition,
adaptive difficulty, dyslexia-friendly font toggle, coin shop, printable certificates.

---

## 🛠️ Scripts

```bash
npm run dev        # dev server
npm run build      # production build
npm start          # serve the production build
npm run typecheck  # tsc --noEmit
npx drizzle-kit push   # apply schema changes
```
