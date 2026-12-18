// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { globalLimiter } from './middlewares/defender.js';
import connectDB from './config/db.js';
import adminRoutes from './routes/adminRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import masterProductRoutes from "./routes/masterProductRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import shopSettingsRoutes from "./routes/shopSettingsRoutes.js";
import adminSettingsRoutes from "./routes/adminSettingsRoutes.js";
import ErrorHandlerMiddleware from "./middlewares/ErrorHandlerMiddleware.js";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import cookieParser from "cookie-parser";

// Load Konfigurasi Lingkungan
dotenv.config();

const app = express();
app.use(
    helmet({
        crossOriginResourcePolicy: false
    })
);
app.use(morgan("dev"));
app.use(compression());
const PORT = process.env.PORT || 5000; 

// Custom Logger untuk mengecek koneksi dari Frontend
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
        console.log(`[INFO] Koneksi masuk dari Frontend: ${origin} (Method: ${req.method} Path: ${req.path})`);
    }
    next();
});

// 1. Jalur Aman CORS (Hanya Front-End kita yang boleh connect)
// Dev: live-server kadang memilih port dinamis (mis. 62018), jadi semua
// localhost/127.0.0.1 port apa pun diizinkan selama bukan production.
const allowedOrigins = [
    'http://localhost:3000', 'http://127.0.0.1:3000',
    'http://localhost:3001', 'http://127.0.0.1:3001'
];
const isProductionEnv = process.env.NODE_ENV === 'production';
const isLocalDevOrigin = (origin) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
app.use(cors({
    origin: function (origin, callback) {
        // Izinkan request tanpa origin (seperti dari Postman) atau origin yang terdaftar
        if (!origin || allowedOrigins.indexOf(origin) !== -1 || (!isProductionEnv && isLocalDevOrigin(origin))) {
            callback(null, true);
        } else {
            console.error(`[BLOCKED] Akses dari origin yang tidak dikenal: ${origin}`);
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true
}));

// 2. Parser untuk membaca data JSON & Formulir
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 3. Akses Folder Upload Gambar secara Aman (path produk & bukti transfer)
app.use('/uploads', express.static('uploads'));

// 4. AKTIFKAN DEFENDER GLOBAL (Memproteksi semua jalur API /api/*)
app.use('/api/', globalLimiter);

// --- AREA ROTASI RUTE (ROUTES) ---
app.get('/', (req, res) => {
    res.send('API Server web-store-online Berjalan & Terproteksi 🚀');
});

// Rute Admin (Login, Kelola Produk, Kelola Pesanan)
app.use('/api/admin', adminRoutes);
// Rute Admin Settings
app.use('/api/admin/settings', adminSettingsRoutes);
// Rute Publik (Katalog Produk, Checkout)
app.use('/api', publicRoutes);
app.use("/api", masterProductRoutes);
app.use("/api", categoryRoutes);
app.use("/api", orderRoutes);
app.use("/api", customerRoutes);
app.use("/api", shopSettingsRoutes);
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint not found."
    });
});
// --- GLOBAL ERROR HANDLER ---
app.use(ErrorHandlerMiddleware);


// Jalankan Mesin Server dalam IIFE async
// agar connectDB() bisa di-await sebelum server mulai menerima request
(async () => {
    // Coba koneksi ke database terlebih dahulu
    await connectDB();

    // Nyalakan server Express setelah proses koneksi selesai
    // (baik berhasil maupun gagal — server tetap jalan)
    app.listen(PORT, () => {
        console.log(`==================================================`);
        console.log(` 🏢 Server WEB STORE ONLINE Berhasil Mengudara!`);
        console.log(` 🌐 URL Utama    : http://localhost:${PORT}`);
        console.log(` 🛡️ Defender State: SEPARATED & ACTIVE`);
        console.log(`==================================================`);
    });
})();