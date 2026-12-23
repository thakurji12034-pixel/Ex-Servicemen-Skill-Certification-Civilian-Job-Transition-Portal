import Document from '../models/Document.js';
import User from '../models/User.js';
import { encryptBuffer, decryptBuffer } from '../utils/cryptoVault.js';
import { recordAudit, notifyUser } from '../utils/auditHelper.js';

export async function uploadEncryptedDocument(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please attach a PDF, JPG, or PNG file (max 2 MB)' });
    }

    const title = String(req.body.title || req.file.originalname).trim().slice(0, 150);
    const allowedTypes = ['Discharge Book', 'Trade Certificate', 'PPO', 'Service Record', 'Resume', 'Other'];
    const docType = allowedTypes.includes(req.body.docType) ? req.body.docType : 'Other';

    const { encryptedData, iv, authTag } = encryptBuffer(req.file.buffer);

    const doc = await Document.create({
      owner: req.user._id,
      title,
      docType,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      encryptedData,
      iv,
      authTag,
      verificationStatus: 'pending',
    });

    await recordAudit({
      actor: req.user,
      action: 'DOCUMENT_UPLOAD_ENCRYPTED',
      targetType: 'Document',
      targetId: doc._id,
      details: `Encrypted (${doc.docType}, ${doc.sizeBytes} bytes)`,
    });

    return res.status(201).json({
      success: true,
      document: {
        _id: doc._id,
        owner: doc.owner,
        title: doc.title,
        docType: doc.docType,
        originalName: doc.originalName,
        mimeType: doc.mimeType,
        sizeBytes: doc.sizeBytes,
        verificationStatus: doc.verificationStatus,
        sharedWithEmployers: doc.sharedWithEmployers,
        createdAt: doc.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listMyDocuments(req, res, next) {
  try {
    const documents = await Document.find({ owner: req.user._id })
      .select('-encryptedData -iv -authTag')
      .populate('sharedWithEmployers', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, documents });
  } catch (err) {
    next(err);
  }
}

export async function shareDocumentWithEmployer(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    if (String(doc.owner) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the document owner can manage sharing' });
    }

    const { employerUserId, share } = req.body;
    const employer = await User.findOne({ _id: employerUserId, role: 'employer' });
    if (!employer) {
      return res.status(404).json({ success: false, message: 'Target employer account not found' });
    }

    if (share) {
      if (!doc.sharedWithEmployers.some((id) => String(id) === String(employer._id))) {
        doc.sharedWithEmployers.push(employer._id);
      }
      await notifyUser({
        userId: employer._id,
        title: 'Veteran Shared an Encrypted Document',
        message: `${req.user.name} shared "${doc.title}" (${doc.docType}) with your organization.`,
        type: 'verification',
        link: '/employer',
      });
    } else {
      doc.sharedWithEmployers = doc.sharedWithEmployers.filter((id) => String(id) !== String(employer._id));
    }

    await doc.save();

    await recordAudit({
      actor: req.user,
      action: share ? 'DOCUMENT_SHARED' : 'DOCUMENT_UNSHARED',
      targetType: 'Document',
      targetId: doc._id,
      details: `${share ? 'Shared with' : 'Revoked access from'} employer ${employer.email}`,
    });

    const sanitized = await Document.findById(doc._id).select('-encryptedData -iv -authTag').lean();
    return res.json({ success: true, document: sanitized });
  } catch (err) {
    next(err);
  }
}

export async function downloadEncryptedDocument(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id).select('+encryptedData +iv +authTag');
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    const uid = String(req.user._id);
    const isOwner = String(doc.owner) === uid;
    const isAdmin = req.user.role === 'admin';
    const isSharedEmployer =
      req.user.role === 'employer' &&
      doc.sharedWithEmployers.some((allowedId) => String(allowedId) === uid);

    if (!isOwner && !isAdmin && !isSharedEmployer) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you are not authorized to view this encrypted document',
      });
    }

    const plainBuffer = decryptBuffer(doc.encryptedData, doc.iv, doc.authTag);

    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${doc.originalName.replace(/"/g, '')}"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.send(plainBuffer);
  } catch (err) {
    next(err);
  }
}

export async function deleteMyDocument(req, res, next) {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    if (String(doc.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    await doc.deleteOne();
    await recordAudit({
      actor: req.user,
      action: 'DOCUMENT_DELETED',
      targetType: 'Document',
      targetId: doc._id,
      details: doc.title,
    });
    return res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
