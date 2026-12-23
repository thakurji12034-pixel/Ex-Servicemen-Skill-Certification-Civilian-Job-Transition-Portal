import SkillMapping from '../models/SkillMapping.js';
import TrainingProgram from '../models/TrainingProgram.js';
import Job from '../models/Job.js';
import ReferenceItem from '../models/ReferenceItem.js';
import VeteranProfile from '../models/VeteranProfile.js';
import EmployerProfile from '../models/EmployerProfile.js';

export async function getPublicOverview(_req, res, next) {
  try {
    const [
      skillMappingsCount,
      trainingProgramsCount,
      externalJobsCount,
      employerJobsCount,
      verifiedVeteransCount,
      approvedEmployersCount,
      featuredJobs,
      featuredTrainings,
    ] = await Promise.all([
      SkillMapping.countDocuments(),
      TrainingProgram.countDocuments({ isActive: true }),
      Job.countDocuments({ isExternal: true, status: 'open' }),
      Job.countDocuments({ isExternal: false, status: 'open' }),
      VeteranProfile.countDocuments({ verificationStatus: 'verified' }),
      EmployerProfile.countDocuments({ approvalStatus: 'approved' }),
      Job.find({ status: 'open' }).sort({ isExternal: 1, createdAt: -1 }).limit(4).lean(),
      TrainingProgram.find({ isActive: true }).sort({ startDate: 1 }).limit(4).lean(),
    ]);

    return res.json({
      success: true,
      stats: {
        skillMappingsCount,
        trainingProgramsCount,
        openJobsCount: externalJobsCount + employerJobsCount,
        externalJobsCount,
        employerJobsCount,
        verifiedVeteransCount,
        approvedEmployersCount,
      },
      featuredJobs,
      featuredTrainings,
    });
  } catch (err) {
    next(err);
  }
}

export async function searchSkillMappings(req, res, next) {
  try {
    const { branch, search, sector } = req.query;
    const filter = {};
    if (branch && branch !== 'All') filter.branch = branch;
    if (sector && sector !== 'All') filter.sector = sector;
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { militaryTrade: rx },
        { corpsOrStream: rx },
        { equivalentRanks: rx },
        { militarySkills: rx },
        { civilianRoles: rx },
        { certifications: rx },
        { nqrCode: rx },
      ];
    }
    const mappings = await SkillMapping.find(filter).sort({ branch: 1, militaryTrade: 1 }).lean();
    return res.json({ success: true, mappings });
  } catch (err) {
    next(err);
  }
}

export async function listTrainingPrograms(req, res, next) {
  try {
    const { sector, mode, location, provider, targetAudience, search, page = 1, limit = 12 } = req.query;
    const filter = { isActive: true };
    if (sector && sector !== 'All') filter.sector = sector;
    if (mode && mode !== 'All') filter.mode = mode;
    if (targetAudience && targetAudience !== 'All') filter.targetAudience = targetAudience;
    if (provider && provider !== 'All') {
      filter.provider = new RegExp(provider.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (location) {
      filter.location = new RegExp(location.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: rx }, { provider: rx }, { sector: rx }, { courseCode: rx }, { location: rx }];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const [programs, total, sectors] = await Promise.all([
      TrainingProgram.find(filter)
        .sort({ startDate: 1, title: 1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      TrainingProgram.countDocuments(filter),
      TrainingProgram.distinct('sector', { isActive: true }),
    ]);

    return res.json({
      success: true,
      programs,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      sectors: sectors.sort(),
    });
  } catch (err) {
    next(err);
  }
}

export async function listJobs(req, res, next) {
  try {
    const { listingType, sector, location, employmentType, search, page = 1, limit = 12 } = req.query;
    const filter = { status: 'open' };
    if (listingType === 'external') filter.isExternal = true;
    if (listingType === 'platform') filter.isExternal = false;
    if (sector && sector !== 'All') filter.sector = sector;
    if (employmentType && employmentType !== 'All') filter.employmentType = employmentType;
    if (location) {
      filter.location = new RegExp(location.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (search) {
      const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: rx },
        { organization: rx },
        { location: rx },
        { sector: rx },
        { description: rx },
        { requiredSkills: rx },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const [jobs, total, sectors] = await Promise.all([
      Job.find(filter)
        .sort({ isExternal: 1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(filter),
      Job.distinct('sector', { status: 'open' }),
    ]);

    return res.json({
      success: true,
      jobs,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      sectors: sectors.sort(),
    });
  } catch (err) {
    next(err);
  }
}

export async function getJobById(req, res, next) {
  try {
    const job = await Job.findById(req.params.id).lean();
    if (!job) return res.status(404).json({ success: false, message: 'Job listing not found' });
    return res.json({ success: true, job });
  } catch (err) {
    next(err);
  }
}

export async function listReferences(req, res, next) {
  try {
    const { category } = req.query;
    const filter = category && category !== 'All' ? { category } : {};
    const items = await ReferenceItem.find(filter).sort({ category: 1, title: 1 }).lean();
    return res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}
