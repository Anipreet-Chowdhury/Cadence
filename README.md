# Cadence 🥁

**Cadence** is a personal, data-driven fitness and routine tracking platform focused on **consistency, progress, and long-term sustainability**.

It brings together habits, workouts, health metrics, and smart progressions into a single, opinionated system — built for people who care about *showing up* just as much as *optimizing*.

> Think: Strava + habit tracking + weekly coaching insights — without the noise.

---

## ✨ Core Goals

- Track **daily routines & habits** over long periods of time  
- Automatically ingest fitness and health data from external sources  
- Generate **smart progressions**, PR detection, and weekly insights  
- Provide calm, actionable feedback (not notification spam)  
- Stay flexible enough to grow into a real product, not a throwaway hackathon app  

---

## 🔌 Planned Integrations

- **Strava**
  - Runs, workouts, pace, distance, PR detection
- **Samsung Health (via Health Connect)**
  - Steps, weight, estimated calorie burn  
  - Synced via a lightweight Android companion app
- **Email & Notifications**
  - Weekly snapshots  
  - Time-window reminders (meals, workouts, habits)

---

## 🧠 Smart Features (in progress)

- Goal-based training progressions (e.g. fat loss, 5K improvement)
- PR recognition (distance, pace, volume)
- Streaks that don’t punish (grace days, recovery awareness)
- Simple readiness & consistency signals
- Rule-based automations  
  _“If steps < X by Y → suggest Z”_

---

## 🧱 Tech Stack

### Frontend
- **Next.js (App Router)**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui**
- **Sonner** (notifications)

### Backend
- **FastAPI**
- **Python 3.11**

### Data & Auth
- **Supabase**
  - Postgres + Row Level Security (RLS)
  - Supabase Auth
- Local development via **Supabase CLI + Docker**

### Tooling
- **pnpm** (monorepo workspaces)
- **Corepack**
- **Docker Desktop**

---

## 📁 Monorepo Structure

```text
cadence/
  apps/
    web/        # Next.js frontend
    api/        # FastAPI backend
  packages/     # Shared code (future)
  supabase/     # DB migrations & local config
