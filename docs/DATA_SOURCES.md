# Verified Data Sources — Ex-Servicemen Skill Certification & Civilian Job Transition Portal

All seeded reference datasets (military-to-civilian skill mappings, training & certification programs, external job notices, and official ESM reference guides) are strictly sourced from official Indian Government, Ministry of Defence, NCVET, and PSU/agency portals. **No fake veterans, fake employers, fake applications, or fabricated reviews are seeded.**

Verification Date: **2026-12-23**

---

## 1. Military-to-Civilian Skill Mappings (`SkillMapping` Collection)

| Dataset Scope | Source Organization | Verified Source URL | Access Date | How Used |
| --- | --- | --- | --- | --- |
| Armed Forces NSQF Qualifications (`-DF-` NQR files: Security Guard Armed, Office Supervisor, Senior Store Keeper, Asst Admin Officer, Admin Officer, Catering Associate, EME/Signals technical roles) | National Council for Vocational Education and Training (NCVET) — MSDE *Punah Sthapan* | https://ncvet.gov.in/ | 2026-12-23 | Maps Army/Navy/Air Force trades & ranks to official NSQF levels (4.5–5.5), NQR codes, and civilian job roles. |
| Equation of Service Trades with NCVT / NTC / NAC Civilian Equivalents | Directorate General Resettlement (DGR) & Ministry of Defence (DESW) | https://dgrindia.gov.in/ | 2026-12-23 | Maps technical trades (Signals, EME Vehicle Mechanic, Electrician, Fitter, Radar, Airframe, Marine) to civilian ITI/NCVT qualifications and Sector Skill Council roles. |

---

## 2. Official Training & Certification Programs (`TrainingProgram` Collection)

| Dataset Scope | Source Organization | Verified Source URL | Access Date | How Used |
| --- | --- | --- | --- | --- |
| Final List of Resettlement Courses for Retired/Retiring Officers: FY 2026–27 (32 courses across IIMs, DIAT Pune, IIFT, ASCI Hyderabad, NSB Noida, TISS, HAL, IICA, ISI Pune) | Directorate General Resettlement (DGR), MoD | https://dgrindia.gov.in/writereaddata/media/documents/Final%20List%20of%20Offrs%20Courses202627.pdf | 2026-12-23 | Seeds Officer resettlement programs with exact Course Numbers, start/end dates, week durations, providers, and locations. |
| Final Courses List for TRG Year 2026–27: JCOs/OR & Equivalents in IAF & IN (515 batches across IIT Ropar, NIELIT, NIESBUD, NITTTR, MEPSC, CEMS, IASC SSC, ICMAI, IED, IIM Jammu, IHM) | Directorate General Resettlement (DGR), MoD | https://dgrindia.gov.in/writereaddata/media/documents/JCOsOR%20Final%20Courses202627.pdf | 2026-12-23 | Seeds JCO/OR technical & vocational batches (Cyber Security, EV Technology, Drone Training, AI Upskilling, Solar PV, Fire Safety, Security Officer, Port Logistics, O Level IT) with verified NSQF levels, durations, and eligibility. |
| Course Reschedule Update (`26-01-2027` Renewable Energy & Management Systems at NSB Noida — commencing 18 Jan 2027) | Directorate General Resettlement (DGR), MoD | https://dgrindia.gov.in/News/Article/2613 | 2026-12-23 | Ensures accurate January 2027 schedule update. |
| National Digital & Vocational Skilling Hub | Skill India Digital Hub (SIDH) / MSDE | https://www.skillindiadigital.gov.in/ | 2026-12-23 | Referenced as a verified national skilling portal for ongoing NSQF short-term upskilling. |

---

## 3. Genuine External Job & Recruitment Notices (`Job` Collection, `isExternal: true`)

| Notice / Portal | Source Organization | Verified Source URL | Published / Closing Date | How Used |
| --- | --- | --- | --- | --- |
| DGR Job Fair Schedule FY 2026–27 (Gorakhpur Air Force Station — 08 Jan 2027; Jaipur Military Station — 22 Jan 2027) | Directorate General Resettlement (DGR), MoD | https://dgrindia.gov.in/News/Article/2610 | Published: 2026-12-07 / Upcoming: 2027-01-08 & 2027-01-22 | Listed as External Listings linking directly to DGR Job Fair registration. |
| ECHS Polyclinic Contractual Appointments (Regional Centres: Chandimandir `15 Jan 2027`, Dehradun Clement Town & Joshimath `31 Dec 2026`, Bareilly Meerut `31 Dec 2026`, Bhubaneswar & Nagpur Pulgaon `30 Dec 2026`, Yol Cantt `28 Dec 2026`) | Ex-Servicemen Contributory Health Scheme (ECHS), MoD | https://www.echs.gov.in/advertisement.php | Last Dates: Dec 2026 – 15 Jan 2027 | Listed as External Listings with direct Station HQ PDF notice URLs and "Apply on official site" action. |
| CRPF Paramedical Staff Recruitment 2027 (502 Vacancies, 10% ESM Quota) | Central Reserve Police Force (MHA) | https://rect.crpf.gov.in/ | Opens: 2027-01-01 / Closing: 2027-01-30 | Listed as External Listing linking directly to `rect.crpf.gov.in`. |
| CSIR-CBRI Roorkee Recruitment (MTS / Technician — ESM Relaxation) | CSIR - Central Building Research Institute | https://cbri.res.in/ | Published: 2026-12-15 / Closing: 2027-01-14 | Listed as External Listing with official portal link. |
| National Career Service (NCS) — Jobs for Ex-Servicemen Filter & DGR Job Assistance | Ministry of Labour & Employment / DGR | https://www.ncs.gov.in/ | Ongoing official portal (referenced on dgrindia.gov.in) | Provides continuous access to Central/PSU ESM-reserved jobs. |

---

## 4. Official Reference Guides (Schemes, Ranks & ESM Definition — `ReferenceItem` Collection)

| Reference Topic | Source Organization | Verified Source URL | Access Date |
| --- | --- | --- | --- |
| 9 DGR Resettlement & Self-Employment Schemes (Security Agency, Coal Loading, CNG Stations, COCO Retail Outlets, OPA, Mother Dairy/Safal, Vita, Tech Services, PM Jan Aushadhi) | Department of Ex-Servicemen Welfare (DESW), MoD | https://desw.gov.in/schemes-DGR | 2026-12-23 |
| Definition of Ex-Servicemen (DoP&T G.S.R 757(E) 10 Oct 2012 & G.S.R. 116(E) 13 Feb 2020 covering SSCOs with gratuity) | Directorate General Resettlement (DGR), MoD | https://dgrindia.gov.in/writereaddata/documents/who_is_an_ex_servicemenrevised.pdf | 2026-12-23 |
| Tri-Service Equivalent Rank Structure (Army / Navy / Air Force — Officers, JCOs, NCOs/ORs) & DGR Registration Guidelines | DESW & DGR, Ministry of Defence | https://desw.gov.in/ | 2026-12-23 |
