import express from 'express';
import { upload } from '../config/cloudinary.js';
import { uploadMaterial, getMaterials, downloadMaterial } from '../controllers/materialController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Enforce 10MB limit for non-admin users
const sizeGuard = (req, res, next) => {
  const isAdmin = req.user?.role === 'admin';
  const maxBytes = isAdmin ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
  if (req.file && req.file.size > maxBytes) {
    return res.status(413).json({ message: `File too large. Max size for your role: ${isAdmin ? '50MB' : '10MB'}.` });
  }
  next();
};

// Upload: must be logged in; admins get 50MB, students get 10MB
router.post('/upload', protect, upload.single('file'), sizeGuard, uploadMaterial);

// Public: get all materials
router.get('/', getMaterials);

// Download: public access with a proper filename
router.get('/:id/download', downloadMaterial);

export default router;
