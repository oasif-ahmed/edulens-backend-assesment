# EduLens Backend Assessment — Student Profile API

A focused REST API built with **Node.js, TypeScript, Express, and native MongoDB** that turns short student notes into structured profile updates without erasing history or saving duplicates.

## Tech Stack
- **Runtime**: Node.js + TypeScript
- **Framework**: Express 5
- **Database**: MongoDB (native `mongodb` driver)
- **AI Extraction**: OpenRouter (`openai/gpt-4o-mini`) with a built-in rule-based fallback (works even without an API key)

---

## Setup & Running Locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   - `MONGODB_URI`: Your MongoDB connection string
   - `MONGODB_DB_NAME`: Database name (default: `edulens`)
   - `OPENROUTER_API_KEY`: Optional — if omitted or unavailable, the rule-based fallback is used automatically

3. **Start the development server**
   ```bash
   npm run dev
   ```
   The server runs on `http://localhost:3000` (or the `PORT` in `.env`).

4. **Run automated tests**
   ```bash
   npm test
   ```

---

## API Endpoints

### 1. Update Student Profile
`POST /students/:id/updates`

Accepts a short note (max 300 characters), extracts `skills`, `interests`, `experiences`, and `goals` (`add` / `remove`), merges them safely into `student_profiles`, and logs the change in `profile_update_logs`.

```bash
curl -X POST http://localhost:3000/students/stu_123/updates \
  -H "Content-Type: application/json" \
  -d '{"note": "I dropped biology club, built a Discord bot in TypeScript, and now want a remote backend internship."}'
```

### 2. Get Student Profile & Recent Changes
`GET /students/:id/profile`

Returns the student's current profile along with their recent change logs.

```bash
curl http://localhost:3000/students/stu_123/profile
```
