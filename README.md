# VeerSetu — Ex-Servicemen Skill Certification & Civilian Job Transition Portal

A full-stack MERN platform helping Indian Armed Forces veterans transition into civilian careers through verified NCVET/DGR military-to-civilian skill mappings, official DGR FY 2026–27 resettlement courses, AES-256-GCM encrypted service document storage, privacy-by-default employer discovery, and verified official recruitment notices.

---

## Live Deployment & Submission Deliverables

- **Live Frontend Web App (Vercel):** https://ex-servicemen-skill-certification-c.vercel.app
- **Live Backend REST API (Render):** https://veersetu-exservicemen-api.onrender.com (Health check: `https://veersetu-exservicemen-api.onrender.com/api/health`)
- **GitHub Repository:** https://github.com/thakurji12034-pixel/Ex-Servicemen-Skill-Certification-Civilian-Job-Transition-Portal
- **Detailed Project Report (PDF):** https://github.com/thakurji12034-pixel/Ex-Servicemen-Skill-Certification-Civilian-Job-Transition-Portal/raw/main/docs/report/ExServicemen_Project_Report.pdf
- **Detailed Project Report (DOCX):** https://github.com/thakurji12034-pixel/Ex-Servicemen-Skill-Certification-Civilian-Job-Transition-Portal/raw/main/docs/report/ExServicemen_Project_Report.docx
- **Walkthrough Explanation Video (MP4):** https://github.com/thakurji12034-pixel/Ex-Servicemen-Skill-Certification-Civilian-Job-Transition-Portal/raw/main/docs/demo/ExServicemen_Project_Explanation.mp4
- **Internship Experience & Feedback Video (MP4):** https://github.com/thakurji12034-pixel/Ex-Servicemen-Skill-Certification-Civilian-Job-Transition-Portal/raw/main/docs/demo/ExServicemen_Internship_Experience_and_Feedback.mp4
- **Copy-Ready Submission Links Index:** [`PROJECT_LINKS.md`](./PROJECT_LINKS.md)

---

## Core Capabilities

1. **Public Landing & Verified Sources (`/`):** Purpose overview, live search across Jobs, Training Programs, and Skill Mappings, verified source links (`DGR`, `DESW`, `NCVET`, `ECHS`), and live registry statistics.
2. **Military-to-Civilian Skill Mapper & Reference Library (`/skill-mapper`):** Search Indian Army, Navy, and Air Force trades (Signals, EME, ASC, AOC, IAF, Indian Navy) mapped to NCVET NSQF levels & NQR codes with one-click **"Add to my profile"**, plus Official ESM Definition (`G.S.R 757(E)` / `G.S.R. 116(E)`), Tri-Service Rank Equivalence, 9 DGR Schemes, and Glossary.
3. **Training & Certification Programs (`/training`):** Filter verified DGR FY 2026–27 Officers & JCO/OR resettlement programs and Skill India Digital Hub offerings by sector, rank audience, mode, and provider; Save or Enroll and access official source PDFs.
4. **Job Board (`/jobs`):** Clearly separates **"External listing"** government/ESM notices (DGR Job Fairs, ECHS Polyclinics, CRPF Paramedical 10% ESM Quota, CSIR-CBRI, NCS) with publication/closing dates & **"Apply on official site"** from direct portal Employer roles with cover notes & optional encrypted document attachment.
5. **Veteran Dashboard & AES-256-GCM Vault (`/veteran`):** Service history editor, verification badge, privacy-by-default consent toggle, encrypted document upload (`<= 2 MB` PDF/JPG/PNG in MongoDB using AES-256-GCM), explicit per-employer document sharing, and in-app notifications.
6. **Employer Dashboard (`/employer`):** Admin approval gate, post & manage jobs, search verified veteran profiles (contact details hidden by default unless veteran consents or applies), inspect shared encrypted documents, and send message-style application status updates (`submitted` -> `shortlisted` -> `interview` -> `hired` / `rejected`).
7. **Admin Governance & KPIs (`/admin`):** Verify veteran profiles & documents, approve/reject employers, moderate jobs/trainings/users, review security audit logs, and track 5 KPIs via Recharts.

---

## Verified Official Data Policy (Zero Fake Data)

All reference records are strictly verified from official government portals as of **2026-12-23** and carry `sourceName`, `sourceUrl`, and `lastVerifiedDate` (`docs/DATA_SOURCES.md`). **No fake people, fake service histories, or fake reviews are seeded.** Three clearly labeled demo accounts are provided strictly for functional testing:

| Role | Email | Password | Note |
| :--- | :--- | :--- | :--- |
| **Demo Admin** (`/admin/login`) | `admin@veersetu.demo` | `Admin@VeerSetu2026` | Demo account |
| **Demo Veteran** | `veteran@veersetu.demo` | `VeerSetu@123` | Demo account |
| **Demo Employer** | `employer@veersetu.demo` | `VeerSetu@123` | Demo account |

---

## Tech Stack

- **Frontend:** React 18 (Vite 6), Tailwind CSS v4, React Router v6, Axios, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js (MVC), Mongoose ODM, Zod, `bcryptjs`, JWT RBAC, Node `crypto` AES-256-GCM, Multer (`<= 2 MB`), Helmet, CORS, Rate Limiting
- **Database:** MongoDB Atlas (`exservicemen` database)
- **Hosting:** Vercel (Frontend) & Render (Backend)

---

## Environment Variables (Names Only)

### Backend (`backend/.env`)
- `NODE_ENV`
- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `DOC_ENCRYPTION_KEY`
- `JWT_EXPIRES_IN`
- `CLIENT_URL`

### Frontend (`frontend/.env`)
- `VITE_API_URL`

---

## Local Setup & Testing

```bash
cd backend && npm install
cp .env.example .env
# Fill MONGODB_URI, JWT_SECRET, DOC_ENCRYPTION_KEY
npm run seed
npm test
npm run dev
```

```bash
cd frontend && npm install
cp .env.example .env
npm run dev
```

---

## Documentation & Visual Overview
- [Product Requirements Document (PRD)](./docs/PRD.md)
- [System Architecture & DB Schema](./docs/ARCHITECTURE.md)
- [Verified Data Sources Catalog](./docs/DATA_SOURCES.md)
- [Detailed Project Report (PDF)](./docs/report/ExServicemen_Project_Report.pdf) & [Word Document (DOCX)](./docs/report/ExServicemen_Project_Report.docx)
- [Project Walkthrough Video (MP4)](./docs/demo/ExServicemen_Project_Explanation.mp4)
- [Internship Experience & Feedback Video (MP4)](./docs/demo/ExServicemen_Internship_Experience_and_Feedback.mp4)

### Key Screenshots & Diagrams
- [Landing Page & Sources](./docs/report/images/fig_home.png)
- [Skill Mapper & Reference Compendium](./docs/report/images/fig_skill_mapper.png)
- [DGR FY 2026-27 Training Catalog](./docs/report/images/fig_training.png)
- [Job Board (External & Portal)](./docs/report/images/fig_jobs.png)
- [Veteran Dashboard & AES-256-GCM Vault](./docs/report/images/fig_veteran.png)
- [Employer Privacy-Protected Search](./docs/report/images/fig_employer.png)
- [Admin KPIs & Recharts Governance](./docs/report/images/fig_admin.png)
- [Mobile View (375px Responsive)](./docs/report/images/fig_mobile.png)
- [Three-Tier Architecture Diagram](./docs/report/images/diag_3tier_arch.png)
- [Twelve-Collection ER Diagram](./docs/report/images/diag_er.png)
