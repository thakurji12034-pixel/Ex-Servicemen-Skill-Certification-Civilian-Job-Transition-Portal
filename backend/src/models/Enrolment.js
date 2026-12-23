import mongoose from 'mongoose';

const enrolmentSchema = new mongoose.Schema(
  {
    veteran: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    program: { type: mongoose.Schema.Types.ObjectId, ref: 'TrainingProgram', required: true, index: true },
    status: { type: String, enum: ['saved', 'enrolled', 'completed'], default: 'enrolled', index: true },
    notes: { type: String, trim: true, maxlength: 400, default: '' },
  },
  { timestamps: true }
);

enrolmentSchema.index({ veteran: 1, program: 1 }, { unique: true });

export default mongoose.model('Enrolment', enrolmentSchema);
