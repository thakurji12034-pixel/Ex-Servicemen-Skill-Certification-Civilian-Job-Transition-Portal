# System Architecture & Database Design
## Ex-Servicemen Skill Certification & Civilian Job Transition Portal (VeerSetu)

### 1. High-Level Architecture
Three-tier cloud-native MERN design:
- **Presentation Tier (Vercel CDN):** React 18 SPA bundled via Vite 6 + Tailwind CSS v4, React Router v6, Axios interceptors (JWT), and Recharts analytics.
- **Application Tier (Render Web Service):** Node.js + Express REST API using strict MVC separation (`models`, `controllers`, `routes`, `middleware`, `utils`), Zod validation, bcrypt (`12` rounds), JWT RBAC (`veteran` / `employer` / `admin`), AES-256-GCM document crypto (`DOC_ENCRYPTION_KEY`), Helmet, CORS, input sanitization, and tiered `express-rate-limit`.
- **Data Tier (MongoDB Atlas — Cluster `TANWAR`, DB `exservicemen`):** 12 normalized Mongoose collections with compound/text indexes for sub-second filtering.

```
[ React 18 + Tailwind SPA ] <--HTTPS/JWT--> [ Express REST API + Zod + AES-256-GCM ] <--TLS--> [ MongoDB Atlas /exservicemen ]
```

- **Architecture Diagram:** [diag_3tier_arch.png](./report/images/diag_3tier_arch.png)
- **Entity-Relationship Diagram:** [diag_er.png](./report/images/diag_er.png)
- **UI Wireframes Blueprint:** [diag_wireframes.png](./report/images/diag_wireframes.png)

### 2. Data Models (`12 Collections`)
1. `users`: Auth credentials, `role`, `status`, `isDemoAccount`, `lastActiveAt`
2. `veteranprofiles`: `user` (unique FK), `branch`, `rank`, `tradeMos`, `yearsOfService`, `postings[]`, `serviceCourses[]`, `skills[]`, `mappedCertifications[]`, `verificationStatus`, `allowEmployerContactShare`
3. `employerprofiles`: `user` (unique FK), `companyName`, `industry`, `location`, `website`, `registrationId`, `approvalStatus`
4. `skillmappings`: `branch`, `militaryTrade`, `equivalentRanks[]`, `civilianRoles[]`, `certifications[]`, `nsqfLevel`, `nqrCode`, `sourceName`, `sourceUrl`, `lastVerifiedDate`
5. `trainingprograms`: `courseCode`, `title`, `provider`, `sector`, `targetAudience`, `mode`, `location`, `durationWeeks`, `eligibility`, `startDate`, `endDate`, `sourceName`, `sourceUrl`, `lastVerifiedDate`
6. `enrolments`: `veteran` (FK), `program` (FK), `status` (`saved` | `enrolled` | `completed`), `notes`
7. `jobs`: `isExternal` (bool), `employer` (nullable FK), `title`, `organization`, `location`, `sector`, `employmentType`, `description`, `eligibility`, `esmReservationNotes`, `publishedDate`, `closingDate`, `externalUrl`, `sourceName`, `sourceUrl`, `lastVerifiedDate`, `status`
8. `applications`: `job` (FK), `veteran` (FK), `employer` (FK), `coverNote`, `sharedDocuments[]` (FK -> Document), `consentContactShare`, `status`, `statusUpdates[]`
9. `documents`: `owner` (FK), `title`, `docType`, `originalName`, `mimeType`, `sizeBytes`, `encryptedData` (Buffer), `iv`, `authTag`, `verificationStatus`, `sharedWithEmployers[]` (FK -> User)
10. `referenceitems`: `category` (`scheme` | `rank` | `definition` | `glossary`), `title`, `summary`, `details`, `sourceName`, `sourceUrl`, `lastVerifiedDate`
11. `notifications`: `user` (FK), `title`, `message`, `type`, `isRead`, `link`
12. `auditlogs`: `actor`, `actorEmail`, `actorRole`, `action`, `targetType`, `targetId`, `details`

### 3. Security & Privacy Architecture
- **AES-256-GCM Encrypted Vault:** `crypto.createCipheriv('aes-256-gcm', keyBuf, iv)` encrypts uploaded PDF/JPG/PNG (`<= 2 MB`) in memory before MongoDB insert; zero plaintext document bytes saved to disk or DB.
- **Explicit Document ACL:** `GET /api/documents/:id/download` verifies `doc.owner === user._id || role === 'admin' || doc.sharedWithEmployers.includes(user._id)`; denies all others with `403 Forbidden`.
- **Employer Search Privacy:** Public/employer veteran directory omits `email` and `phone` unless `allowEmployerContactShare === true` OR the veteran submitted an application with `consentContactShare === true` to that employer.

### 4. Key API Endpoints
- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/public/overview`, `GET /api/public/skills`, `GET /api/public/trainings`, `GET /api/public/jobs`, `GET /api/public/references`
- `GET / PUT /api/veteran/profile`, `POST /api/veteran/skills/add`, `GET /api/veteran/dashboard`, `PATCH /api/veteran/notifications/read`
- `POST /api/trainings/:id/enrol`, `GET /api/veteran/enrolments`
- `POST /api/jobs/:id/apply`, `GET /api/veteran/applications`
- `POST /api/documents`, `GET /api/documents`, `PATCH /api/documents/:id/share`, `GET /api/documents/:id/download`, `DELETE /api/documents/:id`
- `GET / PUT /api/employer/profile`, `POST / PUT / DELETE /api/employer/jobs`, `GET /api/employer/veterans`, `GET /api/employer/applications`, `PATCH /api/employer/applications/:id/status`
- `GET /api/admin/analytics`, `GET /api/admin/veterans`, `PATCH /api/admin/veterans/:id/verify`, `GET /api/admin/employers`, `PATCH /api/admin/employers/:id/approve`, `POST / DELETE /api/admin/trainings`, `POST / PATCH / DELETE /api/admin/jobs`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`, `GET /api/admin/documents`, `GET /api/admin/logs`
