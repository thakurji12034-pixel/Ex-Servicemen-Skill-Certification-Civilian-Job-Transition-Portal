import mongoose from 'mongoose';

const statusUpdateSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['submitted', 'shortlisted', 'interview', 'hired', 'rejected'],
      required: true,
    },
    message: { type: String, trim: true, maxlength: 500, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    veteran: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    coverNote: { type: String, trim: true, maxlength: 1500, default: '' },
    sharedDocuments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
    consentContactShare: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['submitted', 'shortlisted', 'interview', 'hired', 'rejected'],
      default: 'submitted',
      index: true,
    },
    statusUpdates: { type: [statusUpdateSchema], default: [] },
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, veteran: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
