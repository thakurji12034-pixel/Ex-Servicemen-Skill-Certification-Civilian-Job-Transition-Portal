import mongoose from 'mongoose';

const referenceItemSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['scheme', 'rank', 'definition', 'glossary'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    sourceName: { type: String, required: true, trim: true },
    sourceUrl: { type: String, required: true, trim: true },
    lastVerifiedDate: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('ReferenceItem', referenceItemSchema);
