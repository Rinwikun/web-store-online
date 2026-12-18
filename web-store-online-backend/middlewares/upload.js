/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : middlewares/upload.js
 * Description : Multer file upload middleware for product media
 * ----------------------------------------------------------------------
 */

import multer from "multer";
import path   from "path";
import fs     from "fs";

// Ensure uploads directory exists
const UPLOAD_DIR = "uploads/products";
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Folder khusus bukti transfer order
const ORDER_UPLOAD_DIR = "uploads/orders";
if (!fs.existsSync(ORDER_UPLOAD_DIR)) {
    fs.mkdirSync(ORDER_UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination(_req, _file, cb) {
        cb(null, UPLOAD_DIR);
    },
    filename(_req, file, cb) {
        const ext  = path.extname(file.originalname).toLowerCase();
        const base = path.basename(file.originalname, ext)
            .replace(/[^a-z0-9]/gi, "-")
            .toLowerCase()
            .slice(0, 40);
        const ts   = Date.now();
        cb(null, `${base}-${ts}${ext}`);
    },
});

const ALLOWED_MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm", "video/quicktime"];

const fileFilter = (_req, file, cb) => {
    const isVideoField = file.fieldname === "video";
    const allowed = isVideoField
        ? ["video/mp4", "video/webm", "video/quicktime"]
        : ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (ALLOWED_MEDIA_TYPES.includes(file.mimetype) && allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`File type not allowed: ${file.mimetype}`), false);
    }
};

// Upload up to 4 files:
//   thumbnail  — 1 file (slot 2: product main image)
//   gallery    — up to 2 files (slots 3 & 4: extra photos)
export const uploadProductMedia = multer({
    storage,
    fileFilter,
    limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB per file
}).fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "gallery",   maxCount: 2 },
    { name: "video",     maxCount: 1 },
]);

/**
 * Upload bukti transfer pembayaran (1 gambar, maks 5MB).
 */
export const uploadTransferProof = multer({
    storage: multer.diskStorage({
        destination(_req, _file, cb) {
            cb(null, ORDER_UPLOAD_DIR);
        },
        filename(_req, file, cb) {
            const ext  = path.extname(file.originalname).toLowerCase();
            const base = path.basename(file.originalname, ext)
                .replace(/[^a-z0-9]/gi, "-")
                .toLowerCase()
                .slice(0, 40);
            cb(null, `bukti-${base}-${Date.now()}${ext}`);
        },
    }),
    fileFilter(_req, file, cb) {
        if (["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`File type not allowed: ${file.mimetype}`), false);
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
}).single("proof");

/**
 * Middleware that attaches uploaded file paths to req.body
 * so downstream controllers/services can read them normally.
 */
export function attachUploadedFiles(req, _res, next) {
    if (req.files) {
        if (req.files.thumbnail?.[0]) {
            req.body.thumbnail = req.files.thumbnail[0].path.replace(/\\/g, "/");
        }
        if (req.files.gallery?.length) {
            // Merge with any existing gallery array sent as JSON string
            let existing = [];
            try { existing = JSON.parse(req.body.gallery || "[]"); } catch { /* noop */ }

            const incoming = req.files.gallery.map((f, i) => ({
                imageUrl:  f.path.replace(/\\/g, "/"),
                alt:       f.originalname,
                sortOrder: existing.length + i,
            }));
            req.body.gallery = JSON.stringify([...existing, ...incoming]);
        }
        if (req.files.video?.[0]) {
            req.body.videoUrl = req.files.video[0].path.replace(/\\/g, "/");
        }
    }
    next();
}
