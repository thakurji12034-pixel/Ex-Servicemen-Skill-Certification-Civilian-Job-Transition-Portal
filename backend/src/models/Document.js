import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    docType: {
      type: String,
      enum: ['Discharge Book', 'Trade Certificate', 'PPO', 'Service Record', 'Resume', 'Other'],
      default: 'Other',
    },
    originalName: { type: String, required: true, trim: true },
    mimeType: {
      type: String,
      enum: ['application/pdf', 'image/jpeg', 'image/png'],
      required: true,
    },
    sizeBytes: { type: Number, required: true, max: 2 * 1024 * 1024 },
    encryptedData: { type: Buffer, required: true, select: false },
    iv: { type: String, required: true, select: false },
    authTag: { type: String, required: true, select: false },
    encryptionAlg: { type: String, default: 'aes-256-gcm' },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
      index: true,
    },
    verificationNotes: { type: String, trim: true, default: '' },
    sharedWithEmployers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
  },
  { timestamps: true }
);

export default mongoose.model('Document', documentSchema);
