import mongoose from 'mongoose';

const employerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    industry: { type: String, trim: true, default: 'General Industry', index: true },
    location: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    registrationId: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String, trim: true, default: '' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('EmployerProfile', employerProfileSchema);
