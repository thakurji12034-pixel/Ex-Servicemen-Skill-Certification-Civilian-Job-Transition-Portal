import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_64_chars_0123456789abcdef0123456789abcdef012345';
process.env.DOC_ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

const { default: app } = await import('../src/app.js');
const { seedDatabase } = await import('../src/seed/seedData.js');
const { default: Document } = await import('../src/models/Document.js');

let mongod;
let adminToken;
let veteranToken;
let employerToken;
let secondEmployerToken;
let secondEmployerUserId;
let pendingEmployerProfileId;
let firstMappingId;
let firstTrainingId;
let platformJobId;
let externalJobId;
let uploadedDocId;
let applicationId;

describe('VeerSetu Ex-Servicemen Portal API Integration Suite', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create({
      binary: {
        downloadDir: path.join(process.cwd(), '.tmp_mongo_test'),
      },
    });
    await mongoose.connect(mongod.getUri());
    await seedDatabase();
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it('API-01: GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'healthy');
  });

  it('API-02: Public reference data includes NCVET mappings, DGR trainings, and External jobs with Source URLs', async () => {
    const [skills, trainings, jobs, refs] = await Promise.all([
      request(app).get('/api/public/skills'),
      request(app).get('/api/public/trainings'),
      request(app).get('/api/public/jobs'),
      request(app).get('/api/public/references'),
    ]);
    assert.equal(skills.status, 200);
    assert.ok(skills.body.mappings.length >= 10);
    assert.ok(skills.body.mappings[0].sourceUrl.startsWith('https://'));
    firstMappingId = skills.body.mappings[0]._id;

    assert.equal(trainings.status, 200);
    assert.ok(trainings.body.programs.length >= 10);
    firstTrainingId = trainings.body.programs[0]._id;

    assert.equal(jobs.status, 200);
    assert.ok(jobs.body.jobs.some((j) => j.isExternal === true));
    externalJobId = jobs.body.jobs.find((j) => j.isExternal)._id;

    assert.equal(refs.status, 200);
    assert.ok(refs.body.items.length >= 6);
  });

  it('API-03: Auth login works for 3 demo accounts and Zod rejects admin registration publicly (400)', async () => {
    const badReg = await request(app).post('/api/auth/register').send({
      name: 'Invalid',
      email: 'bad@example.com',
      password: '123',
      role: 'admin',
    });
    assert.equal(badReg.status, 400);

    const [a, v, e] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'admin@veersetu.demo', password: 'Admin@VeerSetu2026' }),
      request(app).post('/api/auth/login').send({ email: 'veteran@veersetu.demo', password: 'VeerSetu@123' }),
      request(app).post('/api/auth/login').send({ email: 'employer@veersetu.demo', password: 'VeerSetu@123' }),
    ]);
    assert.equal(a.status, 200);
    assert.equal(v.status, 200);
    assert.equal(e.status, 200);
    adminToken = a.body.token;
    veteranToken = v.body.token;
    employerToken = e.body.token;
  });

  it('API-04: Unauthenticated requests fail (401) and cross-role access fails (403)', async () => {
    const noAuth = await request(app).get('/api/veteran/dashboard');
    assert.equal(noAuth.status, 401);

    const vetCallingAdmin = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${veteranToken}`);
    assert.equal(vetCallingAdmin.status, 403);

    const vetCallingEmp = await request(app)
      .get('/api/employer/veterans')
      .set('Authorization', `Bearer ${veteranToken}`);
    assert.equal(vetCallingEmp.status, 403);
  });

  it('API-05: New employer registration starts pending (403 on job post) until admin approves', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Second Employer Contact',
      email: 'second.emp@company.demo',
      password: 'Password@123',
      role: 'employer',
      companyName: 'Bharat Infrastructure Demo Corp',
      industry: 'Logistics & Supply Chain',
      location: 'Pune',
    });
    assert.equal(reg.status, 201);
    secondEmployerToken = reg.body.token;
    secondEmployerUserId = reg.body.user._id;
    pendingEmployerProfileId = reg.body.profile._id;

    const blockedPost = await request(app)
      .post('/api/employer/jobs')
      .set('Authorization', `Bearer ${secondEmployerToken}`)
      .send({
        title: 'Fleet Supervisor',
        location: 'Pune',
        sector: 'Logistics & Supply Chain',
        description: 'Manage fleet operations and vehicle schedules.',
      });
    assert.equal(blockedPost.status, 403);

    const approve = await request(app)
      .patch(`/api/admin/employers/${pendingEmployerProfileId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ approvalStatus: 'approved' });
    assert.equal(approve.status, 200);
  });

  it('API-06: Veteran profile CRUD, skill mapper add-to-profile, and training enrolment work', async () => {
    const upd = await request(app)
      .put('/api/veteran/profile')
      .set('Authorization', `Bearer ${veteranToken}`)
      .send({ yearsOfService: 16, city: 'Jaipur' });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.profile.city, 'Jaipur');

    const addMap = await request(app)
      .post('/api/veteran/skills/add')
      .set('Authorization', `Bearer ${veteranToken}`)
      .send({ mappingId: firstMappingId });
    assert.equal(addMap.status, 200);
    assert.ok(addMap.body.profile.mappedRoles.length >= 2);

    const enrol = await request(app)
      .post(`/api/veteran/trainings/${firstTrainingId}/enrol`)
      .set('Authorization', `Bearer ${veteranToken}`)
      .send({ status: 'enrolled', notes: 'Submitting via DGR ZSB channel' });
    assert.equal(enrol.status, 201);
    assert.equal(enrol.body.enrolment.status, 'enrolled');
  });

  it('API-07: Document AES-256-GCM encryption at rest and strict unauthorized download ACL (403)', async () => {
    const samplePdf = Buffer.from('%PDF-1.4 SAMPLE ENCRYPTED SERVICE DOCUMENT TEST');
    const up = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${veteranToken}`)
      .field('title', 'Sample Trade Certificate')
      .field('docType', 'Trade Certificate')
      .attach('file', samplePdf, { filename: 'trade_cert.pdf', contentType: 'application/pdf' });
    assert.equal(up.status, 201);
    uploadedDocId = up.body.document._id;

    // Verify encrypted bytes in DB do not match plaintext
    const rawDoc = await Document.findById(uploadedDocId).select('+encryptedData +iv +authTag');
    assert.notEqual(rawDoc.encryptedData.toString('utf8'), samplePdf.toString('utf8'));
    assert.ok(rawDoc.iv.length === 24);
    assert.ok(rawDoc.authTag.length === 32);

    // Owner and Admin can download decrypted bytes
    const ownerDl = await request(app)
      .get(`/api/documents/${uploadedDocId}/download`)
      .set('Authorization', `Bearer ${veteranToken}`);
    assert.equal(ownerDl.status, 200);
    assert.equal(Buffer.compare(ownerDl.body, samplePdf), 0);

    const adminDl = await request(app)
      .get(`/api/documents/${uploadedDocId}/download`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminDl.status, 200);

    // Employer WITHOUT explicit share must receive 403
    const unauthEmpDl = await request(app)
      .get(`/api/documents/${uploadedDocId}/download`)
      .set('Authorization', `Bearer ${employerToken}`);
    assert.equal(unauthEmpDl.status, 403);

    // Second employer without share also denied 403
    const unauthEmp2Dl = await request(app)
      .get(`/api/documents/${uploadedDocId}/download`)
      .set('Authorization', `Bearer ${secondEmployerToken}`);
    assert.equal(unauthEmp2Dl.status, 403);
  });

  it('API-08: Employer privacy by default hides veteran contact details until veteran consents or applies', async () => {
    const search = await request(app)
      .get('/api/employer/veterans')
      .set('Authorization', `Bearer ${secondEmployerToken}`);
    assert.equal(search.status, 200);
    assert.ok(search.body.veterans.length >= 1);
    const vetEntry = search.body.veterans[0];
    assert.equal(vetEntry.contactHidden, true);
    assert.equal(vetEntry.email, null);
    assert.equal(vetEntry.phone, null);
  });

  it('API-09: Approved employer posts job -> veteran applies with shared doc -> contact & doc unlocked ONLY for that employer -> employer marks hired', async () => {
    const postJob = await request(app)
      .post('/api/employer/jobs')
      .set('Authorization', `Bearer ${employerToken}`)
      .send({
        title: 'Senior NOC Telecom Lead',
        location: 'New Delhi',
        sector: 'IT, Telecom & Cyber Security',
        employmentType: 'Full-Time',
        description: 'Lead 24x7 enterprise telecom & NOC monitoring operations.',
        requiredSkills: ['IP Network Setup', 'Telecom Switching'],
      });
    assert.equal(postJob.status, 201);
    platformJobId = postJob.body.job._id;

    // External jobs cannot be applied via portal endpoint
    const extApply = await request(app)
      .post(`/api/veteran/jobs/${externalJobId}/apply`)
      .set('Authorization', `Bearer ${veteranToken}`)
      .send({ coverNote: 'Should reject external apply' });
    assert.equal(extApply.status, 400);

    // Apply to Demo Employer job attaching encrypted document & consenting contact share
    const applyRes = await request(app)
      .post(`/api/veteran/jobs/${platformJobId}/apply`)
      .set('Authorization', `Bearer ${veteranToken}`)
      .send({
        coverNote: '15 years Corps of Signals telemetry experience.',
        sharedDocumentIds: [uploadedDocId],
        consentContactShare: true,
      });
    assert.equal(applyRes.status, 201);
    applicationId = applyRes.body.application._id;

    // Now Demo Employer CAN download the attached document, Second Employer STILL 403
    const allowedDl = await request(app)
      .get(`/api/documents/${uploadedDocId}/download`)
      .set('Authorization', `Bearer ${employerToken}`);
    assert.equal(allowedDl.status, 200);

    const stillBlockedDl = await request(app)
      .get(`/api/documents/${uploadedDocId}/download`)
      .set('Authorization', `Bearer ${secondEmployerToken}`);
    assert.equal(stillBlockedDl.status, 403);

    // Employer updates application status -> shortlisted -> hired
    const statusUpd = await request(app)
      .patch(`/api/employer/applications/${applicationId}/status`)
      .set('Authorization', `Bearer ${employerToken}`)
      .send({ status: 'hired', message: 'Selected following technical panel interview.' });
    assert.equal(statusUpd.status, 200);
    assert.equal(statusUpd.body.application.status, 'hired');
  });

  it('API-10: Admin KPIs reflect real DB counts (enrolments, applications, hired placements)', async () => {
    const kpiRes = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(kpiRes.status, 200);
    assert.equal(kpiRes.body.kpis.jobApplicationsSubmitted, 1);
    assert.equal(kpiRes.body.kpis.certificationEnrolments, 1);
    assert.equal(kpiRes.body.kpis.successfulPlacements, 1);
  });

  it('API-11: Document validation rejects oversized/invalid files and non-owner delete returns 403', async () => {
    const bigBuf = Buffer.alloc(2 * 1024 * 1024 + 50, 'a');
    const overSize = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${veteranToken}`)
      .field('title', 'Too Large')
      .attach('file', bigBuf, { filename: 'huge.pdf', contentType: 'application/pdf' });
    assert.equal(overSize.status, 400);

    const unauthDel = await request(app)
      .delete(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${employerToken}`);
    assert.equal(unauthDel.status, 403);
  });
});
