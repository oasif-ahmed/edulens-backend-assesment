# EduLens Backend Engineer Intern Assessment — Implementation Plan

## Goal
Build a small, focused REST API in **Node.js + TypeScript + Express + Native MongoDB** that turns short student notes into a living student profile without losing history or saving duplicates.

---

## Current Setup (Done)
- Express 5 + TypeScript (`ESNext` / `bundler`) initialized
- `.env` and `.env.example` configured
- `src/config/index.ts` and `src/config/db.ts` (native `mongodb` driver connected to `edulens` database)
- `src/app.ts` and `src/server.ts`

---

## Step-by-Step Implementation Plan

### Step 1: Define Types & Collections (`src/modules/student/student.types.ts`)
- **`StudentProfile`** (`student_profiles` collection):
  - `studentId: string`
  - `skills: string[]`
  - `interests: string[]`
  - `experiences: string[]`
  - `goals: string[]`
  - `createdAt: Date`
  - `updatedAt: Date`
- **`ProfileUpdateLog`** (`profile_update_logs` collection):
  - `studentId: string`
  - `rawNote: string`
  - `changes`: `{ added: ..., removed: ... }` per category (`skills`, `interests`, `experiences`, `goals`)
  - `createdAt: Date`

### Step 2: Note Extraction Service (`src/modules/student/student.extractor.ts`)
- Accept a plain-text student note (e.g., *"I dropped biology club, built a Discord bot in TypeScript, and now want a remote backend internship."*).
- Extract structured updates (`add` and `remove` for `skills`, `interests`, `experiences`, `goals`).
- Support a free AI API (e.g., Gemini) **with a rule-based fallback** so the project runs out of the box without requiring a paid/active API key.
- Validate and sanitize the extracted JSON so malformed AI responses never crash the server.

### Step 3: Profile Merge & History Logic (`src/modules/student/student.service.ts`)
- **`applyStudentUpdate(studentId, note)`**:
  - Fetch or initialize the student's `StudentProfile`.
  - Apply `add` items with case-insensitive deduplication.
  - Apply `remove` items (e.g., *"dropped biology club"*) safely without erasing unrelated history.
  - Record an entry in `profile_update_logs` with the `rawNote` and exact `changes` made.
- **`getStudentProfile(studentId)`**:
  - Return the current `StudentProfile` along with recent `profile_update_logs` ("what changed recently").

### Step 4: Controller, Validation & Routes (`src/modules/student/`)
- **`POST /students/:id/updates`**:
  - Validate `:id` and request body (`note` must be a non-empty string within a reasonable max length, e.g. 2000 chars).
  - Return `400 Bad Request` with helpful error messages for invalid/empty/oversized input.
- **`GET /students/:id/profile`**:
  - Return `200 OK` with profile + recent change logs (or `404` if student not found).
- Mount routes in `src/app.ts` and add clean error-handling middleware.

### Step 5: Automated Tests
- Add 2–3 automated tests (using Node's built-in `node:test` or `vitest`) covering:
  1. Normal note update (`POST /students/:id/updates` + `GET /students/:id/profile`)
  2. Deduplication / removal handling (e.g., dropping an item or repeating a skill)
  3. Invalid/empty/oversized input returning `400` cleanly

### Step 6: Documentation
- **`README.md`**: Setup instructions, `.env` configuration, how to run the server & tests, and sample `curl` commands for both endpoints.
- **`AI_WORKFLOW.md`**: Honest answers in your own words to the 3 required questions (why/how you used AI, 2–3 real prompt examples + an AI mistake you fixed, and scaling challenges at 50,000 students).
