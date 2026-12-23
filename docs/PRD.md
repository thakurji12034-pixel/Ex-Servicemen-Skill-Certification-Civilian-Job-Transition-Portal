# Product Requirements Document (PRD)
## Ex-Servicemen Skill Certification & Civilian Job Transition Portal (VeerSetu)

### 1. Problem Statement
Every year, thousands of Indian Armed Forces personnel (Officers, JCOs, and Other Ranks across the Army, Navy, and Air Force) retire or complete their terms of engagement and transition to civilian careers. They encounter five core challenges:
1. Translating military trades, postings, and service courses into civilian qualifications (NCVT/NSQF) is complex.
2. Scattered recruitment notices across DGR, ECHS, PSU, and bank portals cause missed opportunities.
3. Private employers lack a centralized, privacy-respecting portal to discover verified veteran talent.
4. Resettlement training calendars (DGR FY 2026–27 Officers & JCO/OR programs) are locked inside static PDF tables without sector/mode filtering or personal enrolment tracking.
5. Sensitive discharge/service documents require confidential storage rather than public links.

### 2. Objectives
- Deliver a unified **8-page responsive MERN web portal** serving Veterans, Approved Employers, Administrators, and Unauthenticated Visitors.
- Seed **100% real, verified government/NCVET/DGR/ECHS datasets** with clickable `Source` citations and verification timestamps on every record (zero fabricated dummy people).
- Protect uploaded service documents (`<= 2 MB` PDF/JPG/PNG) in MongoDB encrypted at rest using **AES-256-GCM** with strict owner/admin/explicitly-shared-employer ACLs.
- Enforce **privacy by default**: hide veteran email and phone from employers until explicit consent or application submission.

### 3. Functional Scope (8 Pages & Workflows)
1. **Landing / Home (`/`):** Mission overview, transition steps, live search across jobs and courses, verified source badges, honest live DB counters, and reference drawer/links.
2. **Auth (`/login`, `/register`, `/admin/login`):** Public registration for Veterans and Employers; separated Admin login; clearly labeled `"Demo account"` helpers (zero fake personal data).
3. **Veteran Dashboard & Profile (`/veteran`):** Service history editor (branch, rank, trade/MOS, service years, postings, courses), privacy consent toggle, encrypted document vault (`upload` / `share with employer` / `download`), verification badge, and in-app notifications.
4. **Military-to-Civilian Skill Mapper (`/skill-mapper`):** Filter by Service Branch and Trade/Rank to discover mapped civilian roles, NSQF levels, NQR codes, and official certifications with `Source` links + one-click `"Add to my profile"`, plus an Official Transition Reference Library (Rank Equivalence, ESM Gazette Definition, 9 DGR Schemes, Glossary).
5. **Training & Certification Programs (`/training`):** Filterable catalog of verified DGR FY 2026–27 courses (`Officers` and `JCO/OR`) and SIDH upskilling; supports Save / Enroll tracking and external official links.
6. **Job Board (`/jobs`):** Unified view clearly distinguishing `"External listing"` official government/ESM notices (showing publication/closing dates, `Source` link, and `"Apply on official site"`) from platform Employer jobs (direct application with profile, privacy consent notice, optional encrypted document attach, and live application status tracker).
7. **Employer Dashboard (`/employer`):** Company profile management, Admin approval gate, post & manage jobs, search verified veteran talent (respecting contact privacy), review applications, move status (`submitted` -> `shortlisted` -> `interview` -> `hired` / `rejected`) with status messages, and download explicitly shared encrypted documents.
8. **Admin Console (`/admin`):** Verify veteran profiles and inspect uploaded documents, approve/reject employers, manage training programs, jobs/external listings, and users (block/unblock), view Audit Logs, and monitor 5 KPIs via Recharts charts.

### 4. Out of Scope
- Pension calculation/disbursement (SPARSH/PCDA integration)
- Direct government monetary benefit transfer
- Automated AI candidate screening/ranking
- Native iOS/Android apps

### 5. KPIs Tracked in Admin Analytics
1. Registered Veterans
2. Employers Using the Platform (Total & Approved)
3. Job Applications Submitted
4. Certification Enrolments
5. Successful Placements (Applications marked `hired`)
