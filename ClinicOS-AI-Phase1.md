# ClinicOS AI — Phase 1: Foundations

**The AI Operating System for Modern Clinics & Dental Practices**

Status: Draft for approval · Phase 1 of 9 · Do not proceed to Phase 2 until sign-off

---

## 1. Product Requirements Document

### 1.1 Why this exists

Clinics run on WhatsApp threads, paper registers, and receptionists doing three jobs at once. The winning product isn't "more features than the last EMR" — it's the one that removes the most manual work in the first week of use. Every module in this document is filtered through three questions before it gets built:

1. Does this save time?
2. Does this improve patient experience?
3. Would a clinic owner pay monthly for it?

Anything that doesn't clear all three gets cut or pushed to a later phase.

### 1.2 Target customer

**Primary persona — Clinic Owner / Practice Doctor**
Runs a 1–5 doctor clinic or dental practice. Not technical. Currently uses a mix of WhatsApp, a paper/Excel appointment book, and maybe a legacy desktop EMR from 2012. Price-sensitive but will pay for anything that visibly reduces no-shows or receptionist workload.

**Secondary persona — Receptionist / Front Desk**
The actual daily user. Judges the product on how fast check-in and rebooking are, not on feature count.

**Tertiary persona — Patient**
Wants to book without calling, see their records, and get a WhatsApp reminder that isn't a robotic blast.

### 1.3 MVP scope vs. later phases

Building all 8 modules from the brief simultaneously would blow the "zero errors, always production-ready" rule. Prioritized by revenue impact and daily-use frequency:

| Priority         | Module                                         | Why it's here                                                                    |
| ---------------- | ---------------------------------------------- | -------------------------------------------------------------------------------- |
| P0 (Phase 3–4)   | Patient Management                             | Nothing else works without patient records                                       |
| P0 (Phase 4)     | Appointment Management                         | The core daily workflow; this is what gets a clinic to switch                    |
| P0 (Phase 4)     | Reception Dashboard                            | Front desk lives here all day — this drives adoption                             |
| P1 (Phase 5)     | AI Receptionist (WhatsApp booking + reminders) | Highest perceived-value differentiator; justifies premium pricing                |
| P1 (Phase 6)     | Billing (invoices + Stripe)                    | Required to actually charge for the SaaS itself and for clinics to bill patients |
| P1 (Phase 4)     | Doctor Dashboard                               | Needed for doctor buy-in, lighter build than reception                           |
| P2 (Phase 7)     | Patient Portal                                 | High value, but clinics adopt slower here — patients need onboarding             |
| P2 (Phase 8)     | AI Assistant (summarization, SOP search)       | Powerful but not why a clinic signs up on day 1                                  |
| P2 (Phase 8)     | Analytics/Reports/Admin                        | Matters once there's data to show                                                |
| P3 (post-launch) | Outlook Calendar sync, SMS integration         | Nice-to-have, low usage relative to build cost                                   |

This ordering will be revisited at the start of each phase, but it's the working assumption going forward — flag now if the priority should shift (e.g., if Billing needs to come before AI Receptionist for a specific pilot clinic).

### 1.4 Success metrics

- **Activation:** clinic completes first booked appointment within 24h of signup
- **Retention proxy:** % of appointments booked through the system (not manually entered) after week 2
- **AI Receptionist value:** no-show rate reduction vs. clinic's baseline
- **Revenue:** MRR per clinic, upgrade rate from base to AI-add-on tier

### 1.5 Roles & permissions (summary)

| Role         | Sees                                                                                  |
| ------------ | ------------------------------------------------------------------------------------- |
| Owner        | Everything: billing, staff, all patients, analytics, settings                         |
| Doctor       | Own patients, own schedule, own revenue, AI assistant                                 |
| Receptionist | All patients, all appointments, check-in, billing entry — no clinic financial reports |
| Assistant    | Scoped subset of receptionist permissions (configurable)                              |
| Patient      | Own record only, via Patient Portal                                                   |

Enforced at two layers: Clerk organization roles (coarse) + Postgres RLS policies keyed to `clinicId` and `role` (fine-grained, defense in depth).

---

## 2. Architecture

### 2.1 Stack rationale

No changes to the specified stack — it's the right call for this product shape. Notes on why each piece earns its place, since "no unnecessary dependencies" is a hard rule:

- **Next.js 16 App Router** — server components for data-heavy dashboards (patient lists, calendars) cuts client JS substantially; server actions replace a chunk of what would otherwise be bespoke API routes.
- **Clerk** — organizations map directly to clinics (multi-tenancy for free at the auth layer), plus it ships Google/email/magic-link out of the box.
- **Supabase (Postgres) + Prisma** — Prisma for type-safe queries and migrations; raw Postgres RLS underneath as the real security boundary, since Prisma alone doesn't enforce tenant isolation.
- **TanStack Query** — client cache for anything mutated frequently (appointment status, check-in queue) where server components alone would mean full page reloads.
- **Inngest** — reminder generation, no-show follow-ups, and AI receptionist replies are all async/event-driven; this avoids cron-job hacks on Vercel.
- **UploadThing** — patient documents, insurance cards, X-rays — needs virus-scanning-friendly, presigned-URL uploads, not raw Supabase storage calls scattered through the app.
- **OpenAI + Gemini (dual)** — OpenAI as primary for reasoning/generation, Gemini as fallback/cost-optimization for high-volume, lower-stakes tasks (e.g., FAQ classification). Abstracted behind one internal AI service so the provider is swappable per call, not hardcoded per feature.
- **Sentry + PostHog** — Sentry for error tracking (non-negotiable in a system touching medical data), PostHog for product analytics to validate the "does this save time" thesis with real usage data.

### 2.2 High-level system diagram

```
                              ┌─────────────────────────┐
                              │        Vercel Edge        │
                              │  Next.js 16 App Router    │
                              └────────────┬─────────────┘
                                           │
                 ┌─────────────────────────┼─────────────────────────┐
                 │                         │                         │
        ┌────────▼────────┐     ┌──────────▼──────────┐   ┌──────────▼──────────┐
        │   Clerk (Auth)    │     │  Server Actions /     │   │   Inngest (Jobs)     │
        │  Orgs = Clinics    │     │  Route Handlers       │   │  reminders, AI        │
        │  RBAC roles        │     │  (business logic)     │   │  receptionist events   │
        └────────────────────┘     └──────────┬───────────┘   └──────────┬───────────┘
                                               │                          │
                              ┌────────────────▼──────────────────────────▼───────────┐
                              │                  Prisma ORM Layer                       │
                              └────────────────────────────┬────────────────────────────┘
                                                            │
                              ┌─────────────────────────────▼────────────────────────────┐
                              │        Supabase Postgres — RLS enforced per clinicId       │
                              └─────────────────────────────────────────────────────────────┘

        External:  Stripe (billing)  ·  Resend (email)  ·  WhatsApp Business API (AI receptionist)
                   UploadThing (files)  ·  OpenAI/Gemini (AI layer)  ·  Google/Outlook Calendar
```

### 2.3 Multi-tenancy model

Row-level isolation, not schema-per-tenant or database-per-tenant — the right tradeoff for a system meant to scale to thousands of small clinics (schema-per-tenant would be a migrations nightmare at that scale).

- Every tenant-scoped table carries a non-nullable `clinicId`.
- Supabase RLS policy pattern applied to every such table:
  ```sql
  create policy "tenant_isolation" on "Patient"
    using (clinic_id = current_setting('app.current_clinic_id')::uuid);
  ```
- `app.current_clinic_id` is set per-request from the Clerk organization ID at the start of every Prisma transaction — this is the actual security boundary. Prisma queries are a convenience layer on top; RLS is what prevents a bug in application code from leaking cross-tenant data.
- Every write is additionally captured in `AuditLog` with `clinicId`, `userId`, `action`, `entityType`, `entityId`, `metadata`, `createdAt`.

### 2.4 API & data-flow pattern

- **Reads:** React Server Components query Prisma directly where possible (patient list, dashboard stats) — no API round-trip.
- **Mutations:** Server Actions for form submissions (create patient, book appointment); Route Handlers only where a stable external contract is needed (webhooks from Stripe/WhatsApp/Clerk, or endpoints called by Inngest jobs).
- **Client-side interactivity** (drag-reschedule on calendar, live check-in queue): TanStack Query with optimistic updates, invalidated by Inngest-triggered revalidation where multiple staff members are viewing the same data concurrently.

### 2.5 AI architecture

Single internal `AIService` module — every feature (receptionist replies, summarization, SOP search) calls through it rather than hitting OpenAI/Gemini SDKs directly. This is what keeps "swap providers" and "add usage logging" a one-file change instead of a grep-and-replace across the codebase.

- Every AI call logs to `AIUsageLog` (clinicId, feature, tokensIn, tokensOut, costEstimate, model, latencyMs) — this funds the analytics module later and lets us cap usage per subscription tier.
- AI Receptionist runs as an Inngest function chain: inbound WhatsApp/email message → intent classification → (booking / FAQ / handoff-to-human) → response generation → send via WhatsApp Business API / Resend.
- RAG for "Clinic SOP search" and "knowledge base search" uses pgvector on Supabase (already Postgres — no separate vector DB needed) rather than adding Pinecone/Weaviate as a dependency.

### 2.6 Security & compliance posture

- Patient health data is sensitive by nature even where HIPAA doesn't directly apply (clinics outside the US) — the system is built to that bar regardless of jurisdiction.
- Secrets via Vercel encrypted env vars, never committed, never logged.
- Rate limiting on all public-facing endpoints (booking widget, AI receptionist webhook) to prevent abuse.
- All file uploads scanned/validated by type and size before persisting; documents stored with signed, time-limited URLs — never public buckets.
- Audit log is append-only (no update/delete permissions at the DB role level).

---

## 3. Database Schema

Prisma schema for Phase 1 approval. This is the full multi-tenant core — instantiated in Phase 2, not before.

```prisma
// schema.prisma
// Provider/datasource block added in Phase 2 once the Supabase project exists

enum Role {
  OWNER
  DOCTOR
  RECEPTIONIST
  ASSISTANT
  PATIENT
}

enum AppointmentStatus {
  REQUESTED
  CONFIRMED
  CHECKED_IN
  IN_PROGRESS
  COMPLETED
  CANCELLED
  NO_SHOW
  RESCHEDULED
}

enum InvoiceStatus {
  DRAFT
  SENT
  PARTIALLY_PAID
  PAID
  OVERDUE
  VOID
}

enum PaymentStatus {
  PENDING
  SUCCEEDED
  FAILED
  REFUNDED
}

enum SubscriptionPlan {
  STARTER
  GROWTH
  AI_RECEPTIONIST_ADDON
  ENTERPRISE
}

enum SubscriptionStatus {
  TRIALING
  ACTIVE
  PAST_DUE
  CANCELLED
}

model Clinic {
  id            String   @id @default(uuid())
  name          String
  slug          String   @unique
  timezone      String   @default("Asia/Kolkata")
  logoUrl       String?
  address       String?
  phone         String?
  email         String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  users         User[]
  doctors       Doctor[]
  patients      Patient[]
  appointments  Appointment[]
  invoices      Invoice[]
  documents     Document[]
  auditLogs     AuditLog[]
  subscription  Subscription?
  aiUsageLogs   AIUsageLog[]
  apiKeys       ApiKey[]
  notifications Notification[]
}

model User {
  id          String   @id @default(uuid())
  clinicId    String
  clerkUserId String   @unique
  role        Role
  firstName   String
  lastName    String
  email       String
  avatarUrl   String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  clinic      Clinic   @relation(fields: [clinicId], references: [id])
  doctor      Doctor?
  messagesSent Message[] @relation("MessageSender")

  @@index([clinicId])
  @@unique([clinicId, email])
}

model Doctor {
  id             String   @id @default(uuid())
  clinicId       String
  userId         String   @unique
  specialization String?
  bio            String?
  consultFeeCents Int     @default(0)
  createdAt      DateTime @default(now())

  clinic         Clinic   @relation(fields: [clinicId], references: [id])
  user           User     @relation(fields: [userId], references: [id])
  appointments   Appointment[]
  availability   DoctorAvailability[]

  @@index([clinicId])
}

model DoctorAvailability {
  id         String   @id @default(uuid())
  doctorId   String
  weekday    Int      // 0-6
  startTime  String   // "09:00"
  endTime    String   // "17:00"
  slotMinutes Int     @default(30)

  doctor     Doctor   @relation(fields: [doctorId], references: [id])

  @@index([doctorId])
}

model Patient {
  id               String   @id @default(uuid())
  clinicId         String
  firstName        String
  lastName         String
  dob              DateTime?
  gender            String?
  phone            String?
  email            String?
  address          String?
  emergencyContactName  String?
  emergencyContactPhone String?
  allergies        String[]
  insuranceProvider String?
  insuranceNumber  String?
  notes            String?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  clinic           Clinic   @relation(fields: [clinicId], references: [id])
  appointments     Appointment[]
  medicalRecords   MedicalRecord[]
  documents        Document[]
  invoices         Invoice[]
  messages         Message[]

  @@index([clinicId])
  @@index([clinicId, phone])
}

model Appointment {
  id           String             @id @default(uuid())
  clinicId     String
  patientId    String
  doctorId     String
  status       AppointmentStatus  @default(REQUESTED)
  startTime    DateTime
  endTime      DateTime
  reason       String?
  isRecurring  Boolean            @default(false)
  recurrenceRule String?
  source       String             @default("manual") // manual | ai_receptionist | patient_portal
  createdAt    DateTime           @default(now())
  updatedAt    DateTime           @updatedAt

  clinic       Clinic   @relation(fields: [clinicId], references: [id])
  patient      Patient  @relation(fields: [patientId], references: [id])
  doctor       Doctor   @relation(fields: [doctorId], references: [id])
  treatment    Treatment?

  @@index([clinicId, startTime])
  @@index([doctorId, startTime])
}

model Treatment {
  id            String   @id @default(uuid())
  appointmentId String   @unique
  diagnosis     String?
  notes         String?
  followUpDate  DateTime?
  createdAt     DateTime @default(now())

  appointment   Appointment @relation(fields: [appointmentId], references: [id])
}

model Invoice {
  id           String        @id @default(uuid())
  clinicId     String
  patientId    String
  status       InvoiceStatus @default(DRAFT)
  totalCents   Int
  currency     String        @default("INR")
  dueDate      DateTime?
  stripeInvoiceId String?
  createdAt    DateTime      @default(now())

  clinic       Clinic   @relation(fields: [clinicId], references: [id])
  patient      Patient  @relation(fields: [patientId], references: [id])
  lineItems    InvoiceLineItem[]
  payments     Payment[]

  @@index([clinicId, status])
}

model InvoiceLineItem {
  id         String  @id @default(uuid())
  invoiceId  String
  description String
  quantity   Int     @default(1)
  unitPriceCents Int

  invoice    Invoice @relation(fields: [invoiceId], references: [id])
}

model Payment {
  id             String        @id @default(uuid())
  invoiceId      String
  amountCents    Int
  status         PaymentStatus @default(PENDING)
  stripePaymentId String?
  method         String?       // card | cash | upi
  createdAt      DateTime      @default(now())

  invoice        Invoice @relation(fields: [invoiceId], references: [id])
}

model MedicalRecord {
  id         String   @id @default(uuid())
  patientId  String
  title      String
  content    String
  recordType String   // note | lab_result | prescription | imaging
  createdAt  DateTime @default(now())

  patient    Patient  @relation(fields: [patientId], references: [id])
}

model Document {
  id         String   @id @default(uuid())
  clinicId   String
  patientId  String?
  uploadedById String
  fileName   String
  fileUrl    String
  fileType   String
  sizeBytes  Int
  createdAt  DateTime @default(now())

  clinic     Clinic   @relation(fields: [clinicId], references: [id])
  patient    Patient? @relation(fields: [patientId], references: [id])

  @@index([clinicId])
}

model Message {
  id         String   @id @default(uuid())
  clinicId   String
  patientId  String?
  senderId   String?
  channel    String   // whatsapp | email | portal | sms
  direction  String   // inbound | outbound
  body       String
  aiGenerated Boolean @default(false)
  createdAt  DateTime @default(now())

  patient    Patient? @relation(fields: [patientId], references: [id])
  sender     User?    @relation("MessageSender", fields: [senderId], references: [id])

  @@index([clinicId, patientId])
}

model Notification {
  id        String   @id @default(uuid())
  clinicId  String
  userId    String?
  title     String
  body      String
  type      String   // reminder | system | billing
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())

  clinic    Clinic   @relation(fields: [clinicId], references: [id])

  @@index([clinicId, userId, isRead])
}

model AuditLog {
  id         String   @id @default(uuid())
  clinicId   String
  userId     String?
  action     String
  entityType String
  entityId   String
  metadata   Json?
  createdAt  DateTime @default(now())

  clinic     Clinic   @relation(fields: [clinicId], references: [id])

  @@index([clinicId, createdAt])
}

model Subscription {
  id                String              @id @default(uuid())
  clinicId          String              @unique
  plan              SubscriptionPlan
  status            SubscriptionStatus
  stripeCustomerId  String?
  stripeSubscriptionId String?
  currentPeriodEnd  DateTime?
  createdAt         DateTime            @default(now())

  clinic            Clinic @relation(fields: [clinicId], references: [id])
}

model AIUsageLog {
  id           String   @id @default(uuid())
  clinicId     String
  feature      String   // receptionist | summarization | sop_search
  model        String
  tokensIn     Int
  tokensOut    Int
  costCentsEstimate Int
  latencyMs    Int
  createdAt    DateTime @default(now())

  clinic       Clinic   @relation(fields: [clinicId], references: [id])

  @@index([clinicId, createdAt])
}

model ApiKey {
  id         String   @id @default(uuid())
  clinicId   String
  name       String
  keyHash    String   @unique
  lastUsedAt DateTime?
  createdAt  DateTime @default(now())
  revokedAt  DateTime?

  clinic     Clinic   @relation(fields: [clinicId], references: [id])

  @@index([clinicId])
}
```

**Deliberate omissions from this draft** (flag if any should move up):

- No `Waitlist` model — folded into `Appointment` via a `REQUESTED` status + a `priority` field to be added in Phase 4 once real waitlist UX is scoped.
- No separate `Prescription` model yet — modeled as a `MedicalRecord` with `recordType: prescription` until Patient Portal (Phase 7) needs structured prescription data.

---

## 4. Folder Structure

```
clinicos-ai/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── app/
│   │   ├── (marketing)/                # public landing pages
│   │   │   ├── page.tsx
│   │   │   └── pricing/
│   │   ├── (auth)/                     # Clerk sign-in/sign-up
│   │   │   ├── sign-in/
│   │   │   └── sign-up/
│   │   ├── (dashboard)/                # authenticated app shell
│   │   │   ├── layout.tsx              # role-aware shell (sidebar/nav)
│   │   │   ├── dashboard/              # doctor/owner overview
│   │   │   ├── reception/              # reception dashboard
│   │   │   ├── patients/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [patientId]/
│   │   │   ├── appointments/
│   │   │   ├── billing/
│   │   │   ├── ai-receptionist/
│   │   │   ├── analytics/
│   │   │   └── settings/
│   │   ├── (portal)/                   # patient-facing portal
│   │   │   └── portal/
│   │   ├── api/
│   │   │   ├── webhooks/
│   │   │   │   ├── stripe/
│   │   │   │   ├── clerk/
│   │   │   │   └── whatsapp/
│   │   │   └── inngest/                # Inngest function endpoint
│   │   └── layout.tsx
│   ├── modules/                        # feature-based, not type-based
│   │   ├── patients/
│   │   │   ├── actions.ts              # server actions
│   │   │   ├── queries.ts
│   │   │   ├── schema.ts               # zod validation
│   │   │   └── components/
│   │   ├── appointments/
│   │   ├── billing/
│   │   ├── ai-receptionist/
│   │   └── auth/
│   ├── lib/
│   │   ├── prisma.ts                   # singleton client + RLS context helper
│   │   ├── ai/
│   │   │   ├── ai-service.ts           # provider-agnostic AI layer
│   │   │   └── providers/
│   │   ├── inngest/
│   │   │   ├── client.ts
│   │   │   └── functions/
│   │   ├── stripe.ts
│   │   ├── resend.ts
│   │   └── rbac.ts                     # permission checks
│   ├── components/
│   │   ├── ui/                         # shadcn/ui primitives
│   │   └── shared/                     # cross-module composites
│   ├── hooks/
│   ├── types/
│   └── config/
│       └── site.ts
├── .env.example
├── README.md
└── package.json
```

Rationale: feature modules under `src/modules` keep patient/appointment/billing logic colocated and independently reviewable — directly supports "modify only what needs changing" since a Phase 4 change to appointments never touches `modules/billing`.

---

## 5. Design System

### 5.1 Direction

Clinical trust over decorative luxury. A doctor or receptionist scanning this at 8am needs instant legibility, not visual flourish — the "Apple/Stripe/Linear" reference points all share restraint, generous whitespace, and one confident accent color rather than a busy palette.

### 5.2 Color

- **Base (light):** near-white background (`#FAFAF9`), ink text (`#14171A`), not pure black/white — reduces eye strain across long shifts.
- **Base (dark):** deep charcoal (`#0B0D0F`), off-white text (`#F2F2F0`).
- **Primary accent:** a desaturated deep teal (`#0F6E5C`) — reads as clinical/trustworthy without being sterile hospital-blue.
- **Semantic colors:** success (`#1B8A5A`), warning (`#B7791F`), destructive (`#C4432B`), info (`#2E6E9E`) — muted, not saturated alert colors, to avoid a "hospital form" feel.
- All tokens as CSS variables (`--background`, `--foreground`, `--accent`, etc.) so dark mode is a variable swap, not a duplicated component tree.

### 5.3 Typography

- **UI/body:** Inter or Geist Sans — high legibility at small sizes for dense tables (patient lists, appointment grids).
- **Headings/marketing:** a single serif accent (e.g., Fraktion or Söhne alternative) reserved for the marketing site and dashboard page titles only — keeps the in-app experience fast and functional while the landing page gets the premium feel that sells the subscription.
- Type scale: 12 / 14 / 16 / 20 / 24 / 32 / 48, no in-between sizes, to keep every screen consistent.

### 5.4 Spacing & layout

- 4px base unit, scale: 4/8/12/16/24/32/48/64.
- Dashboard content max-width capped (not full-bleed) even on ultrawide monitors — data tables get wide, but forms and record views stay readable.
- Sidebar-based app shell, collapsible, role-aware nav items (a Receptionist never sees a "Revenue" nav item, rather than seeing it disabled).

### 5.5 Motion

- Framer Motion used for state transitions only (dialog open/close, list reordering, tab switches) — never decorative animation on a page a receptionist opens 40 times a day. Duration ceiling: 200ms for micro-interactions, 300ms for page-level transitions.

### 5.6 Components

- shadcn/ui as the primitive layer, themed via the CSS variables above — no visual customization that would break future shadcn updates.
- One `DataTable` composite (sort, filter, pagination) reused across Patients, Appointments, Invoices, Documents — built once in Phase 3, not rebuilt per module.

### 5.7 Accessibility & performance targets

- Lighthouse ≥ 95, Accessibility ≥ 95 (from the brief) — enforced via CI check in Phase 9, but component-level a11y (focus states, ARIA labels, contrast ratios) is a Phase 3+ requirement from the first component built, not a retrofit.

---

## 6. Open Questions Before Phase 2

A few decisions worth locking in before initializing the project, since they affect the schema/architecture above:

1. **WhatsApp Business API provider** — direct Meta Cloud API, or a wrapper like Twilio/Gupshup? Affects the AI Receptionist integration shape in Phase 5, but touches Phase 2 env setup.
2. **Currency/locale default** — schema defaults to INR given the India focus; confirm if multi-currency needs to be in scope earlier than Phase 6.
3. **Pilot clinic** — is there a specific first clinic (e.g., a dental practice) this is being built for? If so, Phase 3 patient fields and Phase 4 appointment types should be shaped around that clinic's actual intake form rather than a generic superset.

---

## Next Phase Plan (Phase 2 preview)

Once this is approved: initialize the Next.js 16 project, wire Clerk auth with organizations mapped to `Clinic`, set up Supabase + Prisma with the schema above (migrations, RLS policies), build the marketing landing page, and scaffold the role-aware dashboard shell. Will stop after that and report Completed/Modified/Created files, testing results, and remaining tasks — same format going forward for every phase.
