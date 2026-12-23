# Digital POSH Hub — Interactive Multi-Tenant SaaS Prototype

Digital POSH Hub is an enterprise-ready SaaS prototype designed for Indian organizations to manage Prevention of Sexual Harassment (POSH) awareness, employee training, assessments, certificates, policy acknowledgements, Internal Committee (IC) information, and compliance analytics.

## Quick Start

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Demo Roles Included

- **HR Admin (`priya.sharma@abctech.in`)** — ABC Technologies Pvt. Ltd. (250 employees, tenant-isolated, restricted IC docs hidden).
- **Employee (`aarav.mehta@abctech.in`)** — Assigned learning, course player, graded assessments, certificates, policy acknowledgement, AI Workplace Scenario Simulator.
- **IC Member (`kavita.joshi@abctech.in`)** — Authorized Internal Committee view with restricted IC governance documentation unlocked.
- **Super Admin (`admin@digitalposhhub.in`)** — Multi-tenant platform console, organization onboarding, subscriptions, global content, and audit logs.
- **Tenant Isolation Check (`siddharth.verma@meridianfinserv.in`)** — Separate Meridian FinServ tenant verifying strict data isolation.

## Architecture Notes

- **Client-side Persistent Demo Store** (`src/context/AppContext.tsx`) with `localStorage` persistence and one-click reset.
- **Production-ready Supabase Schema** (`supabase/schema.sql`) covering all 20 tables with PostgreSQL Row Level Security (RLS) enforcing multi-tenancy and strict IC restricted-document access.
- **Responsible AI Service Layer** (`src/services/aiService.ts`) keeping scenario content and expert-reviewed rubrics separate from the LLM provider. Uses controlled rubric-based mock feedback when no live API key is configured.

## Disclaimer

Digital POSH Hub supports workplace awareness training, policy acknowledgement, and administrative documentation. It does not guarantee legal compliance, act as a formal complaint channel, or provide legal advice. All demo records and simulator scenarios are synthetic.
