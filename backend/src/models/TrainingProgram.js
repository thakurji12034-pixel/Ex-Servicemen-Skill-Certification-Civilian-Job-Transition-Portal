import mongoose from 'mongoose';

const trainingProgramSchema = new mongoose.Schema(
  {
    courseCode: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true, index: true },
    provider: { type: String, required: true, trim: true, index: true },
    sector: { type: String, required: true, trim: true, index: true },
    targetAudience: { type: String, enum: ['Officers', 'JCOs/OR', 'All ESM'], required: true, index: true },
    mode: { type: String, enum: ['In-Person', 'Online', 'Hybrid'], default: 'In-Person', index: true },
    location: { type: String, required: true, trim: true, index: true },
    durationWeeks: { type: Number, min: 1, max: 104, required: true },
    nsqfLevel: { type: String, trim: true, default: '' },
    eligibility: { type: String, required: true, trim: true },
    startDate: { type: String, trim: true, default: '' },
    endDate: { type: String, trim: true, default: '' },
    summary: { type: String, trim: true, default: '' },
    sourceName: { type: String, required: true, trim: true },
    sourceUrl: { type: String, required: true, trim: true },
    lastVerifiedDate: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('TrainingProgram', trainingProgramSchema);
