import multer from 'multer';

const ALLOWED_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

export const uploadDocumentMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB strict limit
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      const err = new Error('Only PDF, JPG, and PNG service documents up to 2 MB are allowed');
      err.statusCode = 400;
      return cb(err);
    }
    cb(null, true);
  },
});
