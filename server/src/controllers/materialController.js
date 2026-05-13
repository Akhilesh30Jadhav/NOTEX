import prisma from '../config/db.js';
import cloudinary from '../config/cloudinary.js';
import { Readable } from 'stream';

export const uploadMaterial = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'File is required.' });
    }

    const fileUrl = req.file.path || req.file.secure_url || null;
    if (!fileUrl) {
      return res.status(500).json({ message: 'Upload failed. Missing file URL.' });
    }

    const material = await prisma.material.create({
      data: {
        title: req.body.title,
        description: req.body.description,
        subject: req.body.subject,
        department: req.body.department,
        year: req.body.year ? parseInt(req.body.year) : null,
        category: req.body.category,
        file_url: fileUrl,
        file_name: req.file.originalname || null,
        uploadedById: req.user?.id || null,
        tags: req.body.tags ? (Array.isArray(req.body.tags) ? req.body.tags : req.body.tags.split(',').map(t => t.trim())) : [],
      }
    });

    res.status(201).json(material);
  } catch (err) { next(err); }
};

export const getMaterials = async (req, res, next) => {
  try {
    const materials = await prisma.material.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(materials);
  } catch (err) { next(err); }
};

export const searchMaterials = async (req, res, next) => {
  try {
    const { q, subject, department, year, category } = req.body;
    const where = {};
    if (q) where.title = { contains: q, mode: 'insensitive' };
    if (subject) where.subject = subject;
    if (department) where.department = department;
    if (year) where.year = parseInt(year);
    if (category) where.category = category;
    const results = await prisma.material.findMany({ where });
    res.json(results);
  } catch (err) { next(err); }
};

export const downloadMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const material = await prisma.material.findUnique({ where: { id } });
    if (!material?.file_url) {
      return res.status(404).json({ message: 'File not found.' });
    }

    await prisma.material.update({ where: { id }, data: { downloads: { increment: 1 } } });
    if (req.user?.id) {
      await prisma.download.create({ data: { userId: req.user.id, materialId: id } });
    }

    const upstream = await fetch(material.file_url);
    if (!upstream.ok || !upstream.body) {
      return res.status(502).json({ message: 'Failed to fetch file.' });
    }

    const rawName = material.file_name || material.title || 'file';
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/octet-stream');
    const length = upstream.headers.get('content-length');
    if (length) res.setHeader('Content-Length', length);

    Readable.fromWeb(upstream.body).pipe(res);
  } catch (err) { next(err); }
};
