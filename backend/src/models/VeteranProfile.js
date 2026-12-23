import mongoose from 'mongoose';

const mappedCertSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    nsqfLevel: { type: String, default: '' },
    nqrCode: { type: String, default: '' },
    sourceName: { type: String, default: '' },
    sourceUrl: { type: String, default: '' },
  },
  { _id: false }
);

const veteranProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    branch: {
      type: String,
      enum: ['Indian Army', 'Indian Navy', 'Indian Air Force', 'Territorial Army / Other ESM', ''],
      default: '',
      index: true,
    },
    rank: { type: String, trim: true, default: '' },
    tradeMos: { type: String, trim: true, default: '', index: true },
    yearsOfService: { type: Number, min: 0, max: 50, default: 0 },
    dischargeYear: { type: Number, min: 1965, max: 2035, default: null },
    postings: { type: [String], default: [] },
    serviceCourses: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    mappedRoles: { type: [String], default: [] },
    mappedCertifications: { type: [mappedCertSchema], default: [] },
    preferredSector: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '', index: true },
    state: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, maxlength: 1000, default: '' },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
      index: true,
    },
    verificationNotes: { type: String, trim: true, default: '' },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date, default: null },
    allowEmployerContactShare: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('VeteranProfile', veteranProfileSchema);
