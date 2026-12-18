import multer from 'multer';
import { uploadOrderProof, uploadProductFile } from '../database/storage.js';

const storage = multer.memoryStorage();
const ALLOWED_MEDIA_TYPES = new Set([
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'video/mp4', 'video/webm', 'video/quicktime',
]);

function fileFilter(_req, file, callback) {
    const isVideoField = file.fieldname === 'video';
    const allowed = isVideoField
        ? ['video/mp4', 'video/webm', 'video/quicktime']
        : ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (ALLOWED_MEDIA_TYPES.has(file.mimetype) && allowed.includes(file.mimetype)) callback(null, true);
    else callback(new Error(`File type not allowed: ${file.mimetype}`), false);
}

export const uploadProductMedia = multer({
    storage,
    fileFilter,
    limits: { fileSize: 4 * 1024 * 1024 },
}).fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'gallery', maxCount: 2 },
    { name: 'video', maxCount: 1 },
]);

export const uploadTransferProof = multer({
    storage,
    fileFilter(_req, file, callback) {
        if (['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) callback(null, true);
        else callback(new Error(`File type not allowed: ${file.mimetype}`), false);
    },
    limits: { fileSize: 4 * 1024 * 1024 },
}).single('proof');

export async function attachUploadedFiles(req, _res, next) {
    try {
        if (req.files?.thumbnail?.[0]) req.body.thumbnail = await uploadProductFile(req.files.thumbnail[0]);
        if (req.files?.gallery?.length) {
            let existing = [];
            try { existing = JSON.parse(req.body.gallery || '[]'); } catch { /* Ignore malformed optional gallery JSON. */ }
            const incoming = await Promise.all(req.files.gallery.map(async (file, index) => ({
                imageUrl: await uploadProductFile(file),
                alt: file.originalname,
                sortOrder: existing.length + index,
            })));
            req.body.gallery = JSON.stringify([...existing, ...incoming]);
        }
        if (req.files?.video?.[0]) req.body.videoUrl = await uploadProductFile(req.files.video[0]);
        next();
    } catch (error) { next(error); }
}

export async function storeTransferProof(req, _res, next) {
    try {
        if (req.file) req.file.path = await uploadOrderProof(req.file);
        next();
    } catch (error) { next(error); }
}
