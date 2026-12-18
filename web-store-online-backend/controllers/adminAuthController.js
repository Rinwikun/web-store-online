import Admin from '../models/Admin.js';
import generateToken from '../utils/generateToken.js';
import { validationResult } from 'express-validator';
import crypto from 'crypto';

/**
 * @desc    Auth admin & get token
 * @route   POST /api/admin/login
 * @access  Public
 */
export const authAdmin = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array().map(err => err.msg) });
        }

        const { username, email, password } = req.body;
        const identifier = String(email || username || '').trim();

        if (!identifier || !password) {
            return res.status(400).json({ success: false, message: 'Email/username dan password wajib diisi.' });
        }

        // The login screen uses an email address, while existing integrations
        // may still submit a username. Support both without hashing email.
        const escapedIdentifier = identifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const admin = await Admin.findOne({
            $or: [
                { username: new RegExp(`^${escapedIdentifier}$`, 'i') },
                { email: identifier.toLowerCase() }
            ]
        }).select('+password');

        if (admin && (await admin.matchPassword(password))) {
            const token = generateToken(admin._id);
            
            // Set JWT as HTTP-only cookie (Optional but recommended for security)
            res.cookie('jwt', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 1 * 24 * 60 * 60 * 1000, // 1 day
            });

            res.json({
                success: true,
                data: {
                    _id: admin._id,
                    username: admin.username,
                    email: admin.email,
                    role: admin.role,
                    token // You can send token in payload as well if frontend prefers localStorage
                }
            });
        } else {
            res.status(401).json({ success: false, message: 'Email/username atau password salah.' });
        }
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Setup first admin (One-time only)
 * @route   POST /api/admin/setup
 * @access  Public
 */
export const setupFirstAdmin = async (req, res, next) => {
    try {
        const adminCount = await Admin.countDocuments();
        if (adminCount > 0) {
            return res.status(400).json({ success: false, message: 'Setup has already been completed. Admin exists.' });
        }

        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide username, email, and password.' });
        }

        const admin = await Admin.create({
            username,
            email,
            password,
            role: 'superadmin'
        });

        if (admin) {
            res.status(201).json({
                success: true,
                message: 'Admin successfully created! You can now login.',
                data: {
                    username: admin.username,
                    email: admin.email
                }
            });
        } else {
            res.status(400).json({ success: false, message: 'Invalid admin data' });
        }
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Logout admin / clear cookie
 * @route   POST /api/admin/logout
 * @access  Private
 */
export const logoutAdmin = (req, res) => {
    res.cookie('jwt', '', {
        httpOnly: true,
        expires: new Date(0),
    });
    res.json({ success: true, message: 'Logged out successfully' });
};

/**
 * @desc    Create a one-time password reset token.
 * @route   POST /api/admin/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
    try {
        const email = String(req.body.email || '').trim().toLowerCase();
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email wajib diisi.' });
        }

        const admin = await Admin.findOne({ email }).select('+passwordResetToken +passwordResetExpires');
        // Keep the public response generic, so an email address cannot be enumerated.
        if (!admin) {
            return res.json({ success: true, message: 'Jika email terdaftar, kode reset telah dibuat.' });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        admin.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        admin.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
        await admin.save({ validateBeforeSave: false });

        const response = { success: true, message: 'Kode reset berlaku selama 15 menit.' };
        // Development has no mail provider. Expose the token only locally so
        // the reset flow can be tested; production should send it by email.
        if (process.env.NODE_ENV !== 'production') response.resetToken = resetToken;
        return res.json(response);
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Reset password using an unexpired one-time token.
 * @route   POST /api/admin/reset-password
 * @access  Public
 */
export const resetPassword = async (req, res, next) => {
    try {
        const { token, password } = req.body;
        if (!token || !password || String(password).length < 6) {
            return res.status(400).json({ success: false, message: 'Kode reset dan password baru minimal 6 karakter wajib diisi.' });
        }

        const hashedToken = crypto.createHash('sha256').update(String(token)).digest('hex');
        const admin = await Admin.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: new Date() }
        }).select('+password +passwordResetToken +passwordResetExpires');

        if (!admin) {
            return res.status(400).json({ success: false, message: 'Kode reset tidak valid atau sudah kedaluwarsa.' });
        }

        admin.password = String(password);
        admin.passwordResetToken = undefined;
        admin.passwordResetExpires = undefined;
        await admin.save();
        return res.json({ success: true, message: 'Password berhasil diubah. Silakan login.' });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get admin profile
 * @route   GET /api/admin/profile
 * @access  Private
 */
export const getAdminProfile = async (req, res) => {
    const admin = await Admin.findById(req.admin._id);
    if (admin) {
        res.json({
            success: true,
            data: {
                _id: admin._id,
                username: admin.username,
                email: admin.email,
                role: admin.role,
            },
        });
    } else {
        res.status(404).json({ success: false, message: 'Admin not found' });
    }
};

/**
 * @desc    Update admin profile
 * @route   PUT /api/admin/profile
 * @access  Private
 */
export const updateAdminProfile = async (req, res) => {
    const admin = await Admin.findById(req.admin._id);
    if (admin) {
        admin.username = req.body.username || admin.username;
        admin.email = req.body.email || admin.email;
        
        if (req.body.password) {
            admin.password = req.body.password;
        }

        const updatedAdmin = await admin.save();
        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                _id: updatedAdmin._id,
                username: updatedAdmin.username,
                email: updatedAdmin.email,
                role: updatedAdmin.role,
            },
        });
    } else {
        res.status(404).json({ success: false, message: 'Admin not found' });
    }
};
