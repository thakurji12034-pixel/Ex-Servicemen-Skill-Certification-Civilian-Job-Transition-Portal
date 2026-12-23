import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    isExternal: { type: Boolean, default: false, index: true },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    employerProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'EmployerProfile', default: null },
    title: { type: String, required: true, trim: true, index: true },
    organization: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true, index: true },
    sector: { type: String, required: true, trim: true, index: true },
    employmentType: {
      type: String,
      enum: ['Full-Time', 'Contractual', 'Job Fair', 'Reserved PSU / Govt', 'Part-Time'],
      default: 'Full-Time',
    },
    salaryOrPayScale: { type: String, trim: true, default: '' },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    eligibility: { type: String, trim: true, default: '' },
    esmReservationNotes: { type: String, trim: true, default: '' },
    requiredSkills: { type: [String], default: [] },
    publishedDate: { type: String, trim: true, default: '' },
    closingDate: { type: String, trim: true, default: '' },
    externalUrl: { type: String, trim: true, default: '' },
    sourceName: { type: String, required: true, trim: true },
    sourceUrl: { type: String, required: true, trim: true },
    lastVerifiedDate: { type: String, required: true, trim: true },
    status: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Job', jobSchema);
