import Admin from '../models/Admin.js';
import { supabase, throwSupabaseError } from '../database/supabase.js';
import { ensureStorageBuckets } from '../database/storage.js';

let readinessCheck;

const connectDB = async () => {
    if (!readinessCheck) {
        readinessCheck = (async () => {
            if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
                throw new Error('Set JWT_SECRET to a random value of at least 32 characters.');
            }
            const { error } = await supabase.rpc('count_app_documents', {
                p_collection: 'admins', p_filter: {},
            });
            throwSupabaseError(error, 'Check Supabase schema');
            await ensureStorageBuckets();

            if (await Admin.countDocuments() === 0) {
                const password = process.env.ADMIN_INITIAL_PASSWORD;
                if (!password || password.length < 12) {
                    throw new Error('Set ADMIN_INITIAL_PASSWORD (at least 12 characters) before starting an empty production database.');
                }
                await Admin.create({
                    username: process.env.ADMIN_INITIAL_USERNAME || 'admin',
                    email: process.env.ADMIN_INITIAL_EMAIL || 'admin@webstoreonline.com',
                    password,
                    role: 'superadmin',
                });
                console.log('[Database] Initial administrator created from deployment environment.');
            }
            console.log('[Database] Supabase Postgres is ready.');
        })().catch((error) => {
            readinessCheck = null;
            throw error;
        });
    }
    return readinessCheck;
};

export default connectDB;
