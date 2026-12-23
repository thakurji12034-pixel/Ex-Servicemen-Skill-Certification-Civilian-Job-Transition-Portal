import User from '../models/User.js';
import VeteranProfile from '../models/VeteranProfile.js';
import EmployerProfile from '../models/EmployerProfile.js';
import TrainingProgram from '../models/TrainingProgram.js';
import Enrolment from '../models/Enrolment.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Document from '../models/Document.js';
import AuditLog from '../models/AuditLog.js';
import { recordAudit, notifyUser } from '../utils/auditHelper.js';

export async function getAdminAnalytics(_req, res, next) {
  try {
    const [
      registeredVeterans,
      verifiedVeterans,
      totalEmployers,
      approvedEmployers,
      jobApplicationsSubmitted,
      certificationEnrolments,
      successfulPlacements,
      totalTrainingPrograms,
      openJobsCount,
      veteranByBranch,
      jobsBySector,
      applicationsByStatus,
    ] = await Promise.all([
      User.countDocuments({ role: 'veteran' }),
      VeteranProfile.countDocuments({ verificationStatus: 'verified' }),
      User.countDocuments({ role: 'employer' }),
      EmployerProfile.countDocuments({ approvalStatus: 'approved' }),
      Application.countDocuments(),
      Enrolment.countDocuments({ status: { $in: ['enrolled', 'completed'] } }),
      Application.countDocuments({ status: 'hired' }),
      TrainingProgram.countDocuments({ isActive: true }),
      Job.countDocuments({ status: 'open' }),
      VeteranProfile.aggregate([
        { $group: { _id: { $cond: [{ $eq: ['$branch', ''] }, 'Not Set', '$branch'] }, count: { $sum: 1 } } },
        { $project: { _id: 0, branch: '$_id', count: 1 } },
      ]),
      Job.aggregate([
        { $match: { status: 'open' } },
        { $group: { _id: '$sector', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
        { $project: { _id: 0, sector: '$_id', count: 1 } },
      ]),
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { _id: 0, status: '$_id', count: 1 } },
      ]),
    ]);

    return res.json({
      success: true,
      kpis: {
        registeredVeterans,
        verifiedVeterans,
        employersUsingPlatform: totalEmployers,
        approvedEmployers,
        jobApplicationsSubmitted,
        certificationEnrolments,
        successfulPlacements,
        totalTrainingPrograms,
        openJobsCount,
      },
      charts: {
        veteranByBranch,
        jobsBySector,
        applicationsByStatus,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminVeterans(_req, res, next) {
  try {
    const [veterans, documents] = await Promise.all([
      VeteranProfile.find().populate('user', 'name email phone status isDemoAccount createdAt').sort({ updatedAt: -1 }).lean(),
      Document.find().select('-encryptedData -iv -authTag').populate('owner', 'name email').sort({ createdAt: -1 }).lean(),
    ]);
    return res.json({ success: true, veterans, documents });
  } catch (err) {
    next(err);
  }
}

export async function verifyVeteranProfile(req, res, next) {
  try {
    const { verificationStatus, verificationNotes } = req.body;
    const profile = await VeteranProfile.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          verificationStatus,
          verificationNotes,
          verifiedBy: req.user._id,
          verifiedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!profile) return res.status(404).json({ success: false, message: 'Veteran profile not found' });

    await Promise.all([
      notifyUser({
        userId: profile.user,
        title: `Service Profile Verification: ${verificationStatus.toUpperCase()}`,
        message: verificationNotes || `Your veteran service record was marked ${verificationStatus}.`,
        type: 'verification',
        link: '/veteran',
      }),
      recordAudit({
        actor: req.user,
        action: 'ADMIN_VERIFY_VETERAN',
        targetType: 'VeteranProfile',
        targetId: profile._id,
        details: `${verificationStatus}: ${verificationNotes || ''}`,
      }),
    ]);

    return res.json({ success: true, profile });
  } catch (err) {
    next(err);
  }
}

export async function verifyDocumentByAdmin(req, res, next) {
  try {
    const { verificationStatus, verificationNotes } = req.body;
    const doc = await Document.findByIdAndUpdate(
      req.params.id,
      { $set: { verificationStatus, verificationNotes } },
      { new: true }
    ).select('-encryptedData -iv -authTag');
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    await Promise.all([
      notifyUser({
        userId: doc.owner,
        title: `Document "${doc.title}" ${verificationStatus}`,
        message: verificationNotes || `Admin reviewed your document (${doc.docType}).`,
        type: 'verification',
        link: '/veteran',
      }),
      recordAudit({
        actor: req.user,
        action: 'ADMIN_VERIFY_DOCUMENT',
        targetType: 'Document',
        targetId: doc._id,
        details: `${verificationStatus}`,
      }),
    ]);

    return res.json({ success: true, document: doc });
  } catch (err) {
    next(err);
  }
}

export async function listAdminEmployers(_req, res, next) {
  try {
    const employers = await EmployerProfile.find()
      .populate('user', 'name email phone status isDemoAccount createdAt')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, employers });
  } catch (err) {
    next(err);
  }
}

export async function approveEmployer(req, res, next) {
  try {
    const { approvalStatus, rejectionReason } = req.body;
    const employer = await EmployerProfile.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          approvalStatus,
          rejectionReason: approvalStatus === 'rejected' ? rejectionReason : '',
          approvedBy: req.user._id,
          approvedAt: approvalStatus === 'approved' ? new Date() : null,
        },
      },
      { new: true }
    );
    if (!employer) return res.status(404).json({ success: false, message: 'Employer profile not found' });

    await Promise.all([
      notifyUser({
        userId: employer.user,
        title: `Employer Account ${approvalStatus.toUpperCase()}`,
        message:
          approvalStatus === 'approved'
            ? 'Your company is approved to post jobs and search verified veteran profiles.'
            : `Employer status set to ${approvalStatus}. ${rejectionReason || ''}`,
        type: 'verification',
        link: '/employer',
      }),
      recordAudit({
        actor: req.user,
        action: 'ADMIN_APPROVE_EMPLOYER',
        targetType: 'EmployerProfile',
        targetId: employer._id,
        details: `${employer.companyName}: ${approvalStatus}`,
      }),
    ]);

    return res.json({ success: true, employer });
  } catch (err) {
    next(err);
  }
}

export async function createAdminTraining(req, res, next) {
  try {
    const program = await TrainingProgram.create(req.body);
    await recordAudit({
      actor: req.user,
      action: 'ADMIN_CREATE_TRAINING',
      targetType: 'TrainingProgram',
      targetId: program._id,
      details: `${program.courseCode} ${program.title}`,
    });
    return res.status(201).json({ success: true, program });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminTraining(req, res, next) {
  try {
    const program = await TrainingProgram.findByIdAndDelete(req.params.id);
    if (!program) return res.status(404).json({ success: false, message: 'Program not found' });
    await Enrolment.deleteMany({ program: program._id });
    return res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function listAdminJobs(_req, res, next) {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 }).lean();
    return res.json({ success: true, jobs });
  } catch (err) {
    next(err);
  }
}

export async function createAdminJob(req, res, next) {
  try {
    const job = await Job.create(req.body);
    await recordAudit({
      actor: req.user,
      action: 'ADMIN_CREATE_JOB',
      targetType: 'Job',
      targetId: job._id,
      details: job.title,
    });
    return res.status(201).json({ success: true, job });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminJob(req, res, next) {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    await Application.deleteMany({ job: job._id });
    return res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function listAdminUsers(_req, res, next) {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).lean();
    return res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const status = req.body.status === 'blocked' ? 'blocked' : 'active';
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Administrator cannot block their own account' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true }).select('-passwordHash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await recordAudit({
      actor: req.user,
      action: 'ADMIN_USER_STATUS',
      targetType: 'User',
      targetId: user._id,
      details: `${user.email} -> ${status}`,
    });

    return res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

export async function listAdminLogs(_req, res, next) {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(80).lean();
    return res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
}
