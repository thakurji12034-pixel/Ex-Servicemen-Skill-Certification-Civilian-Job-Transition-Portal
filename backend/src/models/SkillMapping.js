import mongoose from 'mongoose';

const skillMappingSchema = new mongoose.Schema(
  {
    branch: {
      type: String,
      enum: ['Indian Army', 'Indian Navy', 'Indian Air Force', 'Tri-Service'],
      required: true,
      index: true,
    },
    militaryTrade: { type: String, required: true, trim: true, index: true },
    corpsOrStream: { type: String, trim: true, default: '' },
    equivalentRanks: { type: [String], default: [] },
    militarySkills: { type: [String], default: [] },
    civilianRoles: { type: [String], required: true },
    certifications: { type: [String], default: [] },
    nsqfLevel: { type: String, trim: true, default: '4.5' },
    nqrCode: { type: String, trim: true, default: '' },
    sector: { type: String, trim: true, default: 'Engineering & Technical', index: true },
    sourceName: { type: String, required: true, trim: true },
    sourceUrl: { type: String, required: true, trim: true },
    lastVerifiedDate: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('SkillMapping', skillMappingSchema);
