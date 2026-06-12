# Voltaic Careers — Electrical Recruitment Platform

A full-stack React frontend for an electrical-engineering recruitment system, covering visitor browsing, multi-step applicant registration, HR dashboard, and posting management.

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

## What's inside (v3)

**Roles & flows**
- **Visitor** → browse jobs, view detail, register, contact
- **Applicant** → 6-step registration (including the Mavco apprenticeship form fields), dashboard with applications/notifications/saved jobs, profile editing, settings
- **HR Admin** → post vacancies via modal, manage individual postings (`/manage/:id`), review applicants, analytics
- **System** → routing, auth context, theme context (light/dark, persisted to localStorage)

**Tech**
- Vite + React 18 + TypeScript + Tailwind CSS
- React Router for navigation
- three.js (`EnergyCore`) — adaptive cyan/teal palette per theme
- lucide-react for iconography
- CSS-variable-driven design tokens for dark/light theming

## Project structure

```
src/
├── App.tsx                            ← ThemeProvider + AuthProvider + 12 routes
├── index.css                          ← CSS variables for both themes
├── types/index.ts                     ← Job, Application, Status types
├── data/{jobs,applications}.ts        ← mock data (swap for API)
├── context/
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx               ← NEW: light/dark with localStorage persistence
├── components/
│   ├── layout/{Navbar,Footer}.tsx     ← Navbar has mobile drawer + theme toggle
│   ├── three/EnergyCore.tsx           ← theme-aware 3D scene
│   ├── ui/
│   │   ├── Button, Input, Select, Badge, StatusBadge
│   │   ├── Modal.tsx                  ← NEW
│   │   ├── Textarea.tsx               ← NEW
│   │   └── ThemeToggle.tsx            ← NEW
│   ├── home/                          ← Hero, Marquee, FeaturedJobs, etc.
│   ├── jobs/JobCard.tsx
│   ├── auth/
│   │   ├── StepProgress.tsx
│   │   ├── RegisterStepAccount       ← Personal + contact + credentials
│   │   ├── RegisterStepNextOfKin     ← NEW: next of kin + current activity (Mavco)
│   │   ├── RegisterStepProfile       ← Education + employment + skills + certs
│   │   ├── RegisterStepProgramme     ← NEW: learnership/apprenticeship table (Mavco)
│   │   ├── RegisterStepDocuments     ← Cert ID, results, proof of residence + CV/licenses
│   │   └── RegisterStepReview        ← 5 summary cards
│   └── dashboard/
│       ├── DashApplications, DashProfile, DashNotifications, DashSaved
│       ├── HROverview, HRPostings, HRApplicants (mobile cards + desktop table), HRAnalytics
│       └── PostVacancyForm.tsx        ← NEW
└── pages/
    ├── HomePage, JobsPage, JobDetailPage, LoginPage
    ├── RegisterPage                   ← 6-step wizard
    ├── ApplicantDashboard             ← horizontal-scroll tabs on mobile
    ├── HRDashboard                    ← embeds Post Vacancy modal
    ├── AboutPage                      ← NEW
    ├── ContactPage                    ← NEW
    ├── SettingsPage                   ← NEW
    ├── EditProfilePage                ← NEW
    └── ManagePostingPage              ← NEW (route: /manage/:id)
```

## Theming

Both themes are driven by CSS variables in `src/index.css`:

```css
:root, [data-theme="dark"] {
  --bg-rgb: 8 8 8;
  --text-rgb: 250 250 250;
  --primary-rgb: 0 212 255;
  ...
}
[data-theme="light"] {
  --bg-rgb: 245 247 250;
  --text-rgb: 10 10 10;
  --primary-rgb: 0 145 179;
  ...
}
```

Tailwind tokens use `<alpha-value>` so opacity modifiers (`text-voltaic-text/60`, `bg-voltaic-primary/10`) work cleanly:

```js
voltaic: {
  bg: "rgb(var(--bg-rgb) / <alpha-value>)",
  text: "rgb(var(--text-rgb) / <alpha-value>)",
  primary: "rgb(var(--primary-rgb) / <alpha-value>)",
  ...
}
```

Toggle persists via `localStorage["voltaic-theme"]`. First-load defaults to `prefers-color-scheme`.

## Mobile-first

- Hamburger drawer under `lg` breakpoint
- Single-column grids by default, expanding at `sm:` / `md:` / `lg:`
- All buttons `min-h-[44px]` for touch targets
- Step progress, dashboard tabs, HR tab strip → horizontal-scroll on mobile
- HR Applicants → desktop table → mobile card list at `md` breakpoint
- Hero typography uses `clamp(...)` so it scales smoothly down to phone widths

## Routes

| Path                | Page                  |
|---------------------|-----------------------|
| `/`                 | HomePage              |
| `/jobs`             | JobsPage              |
| `/jobs/:id`         | JobDetailPage         |
| `/login`            | LoginPage             |
| `/register`         | RegisterPage (6 steps)|
| `/dashboard`        | ApplicantDashboard    |
| `/hr`               | HRDashboard           |
| `/about`            | AboutPage             |
| `/contact`          | ContactPage           |
| `/settings`         | SettingsPage          |
| `/edit-profile`     | EditProfilePage       |
| `/manage/:id`       | ManagePostingPage     |

## Build for production

```bash
npm run build
```

Outputs to `dist/` — drop on any static host (Vercel, Netlify, Cloudflare Pages, S3+CloudFront).
