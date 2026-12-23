import EmployerProfile from '../models/EmployerProfile.js';
import VeteranProfile from '../models/VeteranProfile.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Document from '../models/Document.js';
import Notification from '../models/Notification.js';
import { recordAudit, notifyUser } from '../utils/auditHelper.js';

export async function getEmployerDashboard(req, res, next) {
  try {
    const [profile, jobs, applications, notifications] = await Promise.all([
      EmployerProfile.findOne({ user: req.user._id }).lean(),
      Job.find({ employer: req.user._id, isExternal: false }).sort({ createdAt: -1 }).lean(),
      Application.find({ employer: req.user._id })
        .populate('job', 'title location sector')
        .populate('veteran', 'name email phone')
        .populate('sharedDocuments', 'title docType mimeType sizeBytes verificationStatus')
        .sort({ createdAt: -1 })
        .lean(),
      Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    const veteranIds = applications.map((a) => a.veteran?._id).filter(Boolean);
    const vetProfiles = await VeteranProfile.find({ user: { $in: veteranIds } }).lean();
    const vetProfileMap = Object.fromEntries(vetProfiles.map((v) => [String(v.user), v]));

    const enrichedApplications = applications.map((app) => {
      const vp = app.veteran ? vetProfileMap[String(app.veteran._id)] : null;
      const canSeeContact = Boolean(app.consentContactShare || vp?.allowEmployerContactShare);
      return {
        ...app,
        veteran: app.veteran
          ? {
              _id: app.veteran._id,
              name: app.veteran.name,
              email: canSeeContact ? app.veteran.email : null,
              phone: canSeeContact ? app.veteran.phone : null,
              contactHidden: !canSeeContact,
            }
          : null,
        veteranProfile: vp || null,
      };
    });

    return res.json({
      success: true,
      profile,
      jobs,
      applications: enrichedApplications,
      notifications,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateEmployerProfile(req, res, next) {
  try {
    const profile = await EmployerProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: req.body },
      { new: true, upsert: true }
    );
    return res.json({ success: true, profile });
  } catch (err) {
    next(err);
  }
}

export async function createEmployerJob(req, res, next) {
  try {
    const empProfile = await EmployerProfile.findOne({ user: req.user._id });
    if (!empProfile || empProfile.approvalStatus !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Employer account must be approved by an administrator before posting jobs',
      });
    }

    const job = await Job.create({
      ...req.body,
      isExternal: false,
      employer: req.user._id,
      employerProfile: empProfile._id,
      organization: empProfile.companyName,
      publishedDate: new Date().toISOString().slice(0, 10),
      sourceName: `${empProfile.companyName} (Registered Portal Employer)`,
      sourceUrl: empProfile.website || 'https://dgrindia.gov.in/',
      lastVerifiedDate: new Date().toISOString().slice(0, 10),
      status: 'open',
    });

    await recordAudit({
      actor: req.user,
      action: 'EMPLOYER_JOB_CREATED',
      targetType: 'Job',
      targetId: job._id,
      details: job.title,
    });

    return res.status(201).json({ success: true, job });
  } catch (err) {
    next(err);
  }
}

export async function updateEmployerJob(req, res, next) {
  try {
    const job = await Job.findOne({ _id: req.params.id, employer: req.user._id, isExternal: false });
    if (!job) return res.status(404).json({ success: false, message: 'Job listing not found' });

    const allowed = ['title', 'location', 'sector', 'employmentType', 'salaryOrPayScale', 'description', 'eligibility', 'esmReservationNotes', 'requiredSkills', 'closingDate', 'status'];
    for (const k of allowed) {
      if (req.body[k] !== undefined) job[k] = req.body[k];
    }
    await job.save();
    return res.json({ success: true, job });
  } catch (err) {
    next(err);
  }
}

export async function deleteEmployerJob(req, res, next) {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, employer: req.user._id, isExternal: false });
    if (!job) return res.status(404).json({ success: false, message: 'Job listing not found' });
    await Application.deleteMany({ job: job._id });
    return res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function searchVerifiedVeterans(req, res, next) {
  try {
    const empProfile = await EmployerProfile.findOne({ user: req.user._id }).lean();
    if (!empProfile || empProfile.approvalStatus !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Only admin-approved employers can search verified veteran profiles',
      });
    }

    const { branch, skill, city, search } = req.query;
    const filter = { verificationStatus: 'verified' };
    if (branch && branch !== 'All') filter.branch = branch;
    if (city) filter.city = new RegExp(city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (skill) {
      const rx = new RegExp(skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ skills: rx }, { mappedRoles: rx }, { tradeMos: rx }];
    }
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ tradeMos: rx }, { rank: rx }, { skills: rx }, { mappedRoles: rx }, { preferredSector: rx }];
    }

    const profiles = await VeteranProfile.find(filter)
      .populate('user', 'name email phone isDemoAccount')
      .sort({ updatedAt: -1 })
      .lean();

    // Check which veterans have explicitly consented or applied to this employer, plus documents shared with this employer
    const [employerApps, sharedDocs] = await Promise.all([
      Application.find({ employer: req.user._id, consentContactShare: true }).select('veteran').lean(),
      Document.find({ sharedWithEmployers: req.user._id })
        .select('owner title docType mimeType sizeBytes verificationStatus')
        .lean(),
    ]);

    const consentedVeteranIds = new Set(employerApps.map((a) => String(a.veteran)));
    const docsByOwner = {};
    for (const d of sharedDocs) {
      const k = String(d.owner);
      docsByOwner[k] = docsByOwner[k] || [];
      docsByOwner[k].push(d);
    }

    const sanitizedResults = profiles.map((p) => {
      const uid = String(p.user?._id || '');
      const contactVisible = Boolean(p.allowEmployerContactShare || consentedVeteranIds.has(uid));
      return {
        _id: p._id,
        userId: uid,
        name: p.user?.name || 'Veteran',
        isDemoAccount: Boolean(p.user?.isDemoAccount),
        email: contactVisible ? p.user?.email : null,
        phone: contactVisible ? p.user?.phone : null,
        contactHidden: !contactVisible,
        branch: p.branch,
        rank: p.rank,
        tradeMos: p.tradeMos,
        yearsOfService: p.yearsOfService,
        skills: p.skills,
        mappedRoles: p.mappedRoles,
        mappedCertifications: p.mappedCertifications,
        preferredSector: p.preferredSector,
        city: p.city,
        state: p.state,
        verificationStatus: p.verificationStatus,
        sharedDocuments: docsByOwner[uid] || [],
      };
    });

    return res.json({ success: true, veterans: sanitizedResults });
  } catch (err) {
    next(err);
  }
}

export async function updateApplicationStatus(req, res, next) {
  try {
    const app = await Application.findById(req.params.id).populate('job', 'title organization');
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    if (String(app.employer) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Forbidden: cannot modify another employer application' });
    }

    const { status, message } = req.body;
    app.status = status;
    app.statusUpdates.push({
      status,
      message,
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });
    await app.save();

    await Promise.all([
      notifyUser({
        userId: app.veteran,
        title: `Application Update (${status.toUpperCase()}): ${app.job?.title || 'Job'}`,
        message: `${app.job?.organization || 'Employer'}: "${message}"`,
        type: 'application',
        link: '/jobs',
      }),
      recordAudit({
        actor: req.user,
        action: 'APPLICATION_STATUS_UPDATED',
        targetType: 'Application',
        targetId: app._id,
        details: `${app.job?.title}: ${status} — ${message}`,
      }),
    ]);

    return res.json({ success: true, application: app });
  } catch (err) {
    next(err);
  }
}
