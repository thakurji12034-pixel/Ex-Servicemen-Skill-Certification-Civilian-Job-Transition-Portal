import User from '../models/User.js';
import VeteranProfile from '../models/VeteranProfile.js';
import SkillMapping from '../models/SkillMapping.js';
import TrainingProgram from '../models/TrainingProgram.js';
import Enrolment from '../models/Enrolment.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Document from '../models/Document.js';
import Notification from '../models/Notification.js';
import EmployerProfile from '../models/EmployerProfile.js';
import { recordAudit, notifyUser } from '../utils/auditHelper.js';

export async function getVeteranDashboard(req, res, next) {
  try {
    const [profile, documents, enrolments, applications, notifications, approvedEmployers] = await Promise.all([
      VeteranProfile.findOne({ user: req.user._id }).lean(),
      Document.find({ owner: req.user._id }).select('-encryptedData -iv -authTag').sort({ createdAt: -1 }).lean(),
      Enrolment.find({ veteran: req.user._id }).populate('program').sort({ createdAt: -1 }).lean(),
      Application.find({ veteran: req.user._id })
        .populate('job', 'title organization location sector status isExternal')
        .sort({ createdAt: -1 })
        .lean(),
      Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20).lean(),
      EmployerProfile.find({ approvalStatus: 'approved' }).select('user companyName industry location').lean(),
    ]);

    return res.json({
      success: true,
      user: req.user,
      profile,
      documents,
      enrolments,
      applications,
      notifications,
      approvedEmployers,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateVeteranProfile(req, res, next) {
  try {
    const { name, phone, ...profileFields } = req.body;
    if (name !== undefined || phone !== undefined) {
      await User.findByIdAndUpdate(req.user._id, {
        ...(name !== undefined ? { name } : {}),
        ...(phone !== undefined ? { phone } : {}),
      });
    }

    const profile = await VeteranProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: profileFields },
      { new: true, upsert: true }
    );

    await recordAudit({
      actor: req.user,
      action: 'VETERAN_PROFILE_UPDATE',
      targetType: 'VeteranProfile',
      targetId: profile._id,
      details: `Updated service profile (${profile.branch || 'Branch unset'} / ${profile.tradeMos || 'Trade unset'})`,
    });

    return res.json({ success: true, profile });
  } catch (err) {
    next(err);
  }
}

export async function addSkillMappingToProfile(req, res, next) {
  try {
    const mapping = await SkillMapping.findById(req.body.mappingId).lean();
    if (!mapping) {
      return res.status(404).json({ success: false, message: 'Skill mapping reference not found' });
    }

    let profile = await VeteranProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = await VeteranProfile.create({ user: req.user._id });
    }

    const nextSkills = new Set([...(profile.skills || []), ...(mapping.militarySkills || [])]);
    const nextRoles = new Set([...(profile.mappedRoles || []), ...(mapping.civilianRoles || [])]);
    const existingCertTitles = new Set((profile.mappedCertifications || []).map((c) => c.title));

    const newCerts = [...(profile.mappedCertifications || [])];
    for (const certTitle of mapping.certifications || []) {
      if (!existingCertTitles.has(certTitle)) {
        newCerts.push({
          title: certTitle,
          nsqfLevel: mapping.nsqfLevel || '',
          nqrCode: mapping.nqrCode || '',
          sourceName: mapping.sourceName,
          sourceUrl: mapping.sourceUrl,
        });
        existingCertTitles.add(certTitle);
      }
    }

    if (!profile.tradeMos) profile.tradeMos = mapping.militaryTrade;
    if (!profile.branch && mapping.branch !== 'Tri-Service') profile.branch = mapping.branch;
    profile.skills = [...nextSkills];
    profile.mappedRoles = [...nextRoles];
    profile.mappedCertifications = newCerts;
    await profile.save();

    await recordAudit({
      actor: req.user,
      action: 'SKILL_MAPPING_ADDED',
      targetType: 'VeteranProfile',
      targetId: profile._id,
      details: `Added mapping: ${mapping.militaryTrade}`,
    });

    return res.json({ success: true, profile });
  } catch (err) {
    next(err);
  }
}

export async function enrolTrainingProgram(req, res, next) {
  try {
    const program = await TrainingProgram.findById(req.params.id).lean();
    if (!program) {
      return res.status(404).json({ success: false, message: 'Training program not found' });
    }

    const { status, notes } = req.body;
    const enrolment = await Enrolment.findOneAndUpdate(
      { veteran: req.user._id, program: program._id },
      { $set: { status, notes } },
      { new: true, upsert: true }
    ).populate('program');

    await notifyUser({
      userId: req.user._id,
      title: status === 'saved' ? 'Program Saved' : 'Training Enrolment Recorded',
      message: `${program.title} (${program.provider}) marked as ${status}. Apply/register via the official source link if required by DGR.`,
      type: 'training',
      link: '/training',
    });

    return res.status(201).json({ success: true, enrolment });
  } catch (err) {
    next(err);
  }
}

export async function applyToPlatformJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job || job.status !== 'open') {
      return res.status(404).json({ success: false, message: 'Open job listing not found' });
    }
    if (job.isExternal || !job.employer) {
      return res.status(400).json({
        success: false,
        message: 'External government/PSU listings must be applied to on their official portal',
      });
    }

    const existing = await Application.findOne({ job: job._id, veteran: req.user._id });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already applied to this job listing' });
    }

    const { coverNote, sharedDocumentIds, consentContactShare } = req.body;
    let validDocIds = [];
    if (sharedDocumentIds?.length) {
      const ownedDocs = await Document.find({
        _id: { $in: sharedDocumentIds },
        owner: req.user._id,
      });
      if (ownedDocs.length !== sharedDocumentIds.length) {
        return res.status(403).json({
          success: false,
          message: 'You can only attach encrypted documents owned by your account',
        });
      }
      validDocIds = ownedDocs.map((d) => d._id);
      await Document.updateMany(
        { _id: { $in: validDocIds } },
        { $addToSet: { sharedWithEmployers: job.employer } }
      );
    }

    const application = await Application.create({
      job: job._id,
      veteran: req.user._id,
      employer: job.employer,
      coverNote,
      sharedDocuments: validDocIds,
      consentContactShare: consentContactShare !== false,
      status: 'submitted',
      statusUpdates: [
        {
          status: 'submitted',
          message: 'Application submitted via VeerSetu portal.',
          updatedBy: req.user._id,
        },
      ],
    });

    await Promise.all([
      notifyUser({
        userId: job.employer,
        title: `New Veteran Application: ${job.title}`,
        message: `${req.user.name} submitted an application for ${job.title}.`,
        type: 'application',
        link: '/employer',
      }),
      notifyUser({
        userId: req.user._id,
        title: `Application Sent: ${job.title}`,
        message: `Your application to ${job.organization} has been submitted.`,
        type: 'application',
        link: '/jobs',
      }),
      recordAudit({
        actor: req.user,
        action: 'JOB_APPLICATION_SUBMITTED',
        targetType: 'Application',
        targetId: application._id,
        details: `Applied to ${job.title}`,
      }),
    ]);

    return res.status(201).json({ success: true, application });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationsRead(req, res, next) {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { $set: { isRead: true } });
    return res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
