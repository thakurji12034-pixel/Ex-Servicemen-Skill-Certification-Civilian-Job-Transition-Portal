import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(6).max(100),
  phone: z.string().trim().max(25).optional().default(''),
  role: z.enum(['veteran', 'employer'], {
    errorMap: () => ({ message: 'Public registration supports veteran or employer role only' }),
  }),
  // Veteran optional quick setup fields
  branch: z.enum(['Indian Army', 'Indian Navy', 'Indian Air Force', 'Territorial Army / Other ESM', '']).optional(),
  rank: z.string().trim().max(80).optional(),
  tradeMos: z.string().trim().max(120).optional(),
  // Employer required/optional fields
  companyName: z.string().trim().max(160).optional(),
  industry: z.string().trim().max(100).optional(),
  location: z.string().trim().max(120).optional(),
  website: z.string().trim().max(250).optional(),
  registrationId: z.string().trim().max(100).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

export const veteranProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(25).optional(),
  branch: z.enum(['Indian Army', 'Indian Navy', 'Indian Air Force', 'Territorial Army / Other ESM', '']).optional(),
  rank: z.string().trim().max(80).optional(),
  tradeMos: z.string().trim().max(120).optional(),
  yearsOfService: z.coerce.number().min(0).max(50).optional(),
  dischargeYear: z.union([z.coerce.number().min(1965).max(2035), z.null()]).optional(),
  postings: z.array(z.string().trim().min(1).max(120)).max(25).optional(),
  serviceCourses: z.array(z.string().trim().min(1).max(160)).max(30).optional(),
  skills: z.array(z.string().trim().min(1).max(100)).max(40).optional(),
  mappedRoles: z.array(z.string().trim().min(1).max(120)).max(30).optional(),
  preferredSector: z.string().trim().max(100).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  bio: z.string().trim().max(1000).optional(),
  allowEmployerContactShare: z.boolean().optional(),
});

export const addMappingToProfileSchema = z.object({
  mappingId: z.string().trim().min(1),
});

export const enrolmentSchema = z.object({
  status: z.enum(['saved', 'enrolled', 'completed']).optional().default('enrolled'),
  notes: z.string().trim().max(400).optional().default(''),
});

export const employerProfileSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  industry: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(120),
  website: z.string().trim().max(250).optional().default(''),
  registrationId: z.string().trim().max(100).optional().default(''),
  description: z.string().trim().max(1000).optional().default(''),
});

export const jobCreateSchema = z.object({
  title: z.string().trim().min(3).max(160),
  location: z.string().trim().min(2).max(120),
  sector: z.string().trim().min(2).max(100),
  employmentType: z.enum(['Full-Time', 'Contractual', 'Job Fair', 'Reserved PSU / Govt', 'Part-Time']).optional().default('Full-Time'),
  salaryOrPayScale: z.string().trim().max(100).optional().default(''),
  description: z.string().trim().min(10).max(2000),
  eligibility: z.string().trim().max(500).optional().default(''),
  esmReservationNotes: z.string().trim().max(300).optional().default(''),
  requiredSkills: z.array(z.string().trim().min(1).max(80)).max(20).optional().default([]),
  closingDate: z.string().trim().max(40).optional().default(''),
});

export const adminExternalJobSchema = jobCreateSchema.extend({
  isExternal: z.boolean().optional().default(true),
  organization: z.string().trim().min(2).max(160),
  publishedDate: z.string().trim().max(40).optional().default(''),
  externalUrl: z.string().trim().url().optional().or(z.literal('')),
  sourceName: z.string().trim().min(2).max(140),
  sourceUrl: z.string().trim().url(),
  lastVerifiedDate: z.string().trim().min(4).max(30),
});

export const applicationCreateSchema = z.object({
  coverNote: z.string().trim().max(1500).optional().default(''),
  sharedDocumentIds: z.array(z.string().trim()).max(5).optional().default([]),
  consentContactShare: z.boolean().optional().default(true),
});

export const applicationStatusSchema = z.object({
  status: z.enum(['submitted', 'shortlisted', 'interview', 'hired', 'rejected']),
  message: z.string().trim().min(2).max(500),
});

export const shareDocSchema = z.object({
  employerUserId: z.string().trim().min(1),
  share: z.boolean().optional().default(true),
});

export const verifyVeteranSchema = z.object({
  verificationStatus: z.enum(['verified', 'rejected', 'pending']),
  verificationNotes: z.string().trim().max(500).optional().default(''),
});

export const approveEmployerSchema = z.object({
  approvalStatus: z.enum(['approved', 'rejected', 'pending']),
  rejectionReason: z.string().trim().max(400).optional().default(''),
});

export const adminTrainingSchema = z.object({
  courseCode: z.string().trim().min(2).max(60),
  title: z.string().trim().min(3).max(200),
  provider: z.string().trim().min(2).max(180),
  sector: z.string().trim().min(2).max(100),
  targetAudience: z.enum(['Officers', 'JCOs/OR', 'All ESM']),
  mode: z.enum(['In-Person', 'Online', 'Hybrid']),
  location: z.string().trim().min(2).max(140),
  durationWeeks: z.coerce.number().min(1).max(104),
  nsqfLevel: z.string().trim().max(30).optional().default(''),
  eligibility: z.string().trim().min(2).max(300),
  startDate: z.string().trim().max(40).optional().default(''),
  endDate: z.string().trim().max(40).optional().default(''),
  summary: z.string().trim().max(800).optional().default(''),
  sourceName: z.string().trim().min(2).max(140),
  sourceUrl: z.string().trim().url(),
  lastVerifiedDate: z.string().trim().min(4).max(30),
});
