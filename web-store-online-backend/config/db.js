/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : config/db.js
 * Description : MongoDB Connection Configuration
 * Architecture: Enterprise Configuration Pattern
 * Sprint      : Sprint 22 - Task 22-09
 * ----------------------------------------------------------------------
 */

import mongoose from "mongoose";

/**
 * Connect to MongoDB using Mongoose.
 *
 * Reads MONGO_URI from environment variables.
 * Logs connection status and handles graceful shutdown.
 *
 * @returns {Promise<void>}
 */
const connectDB = async () => {

    try {

        const uri = process.env.MONGO_URI;

        if (!uri) {

            console.error("[Database] MONGO_URI is not defined in .env");
            process.exit(1);

        }

        await mongoose.connect(uri);

        console.log(`[Database] MongoDB Connected: ${mongoose.connection.host}`);

        // Auto-seed default superadmin if database has no admin
        try {
            const Admin = (await import("../models/Admin.js")).default;
            const count = await Admin.countDocuments();
            if (count === 0) {
                const defaultAdmin = new Admin({
                    username: "admin",
                    email: "admin@webstoreonline.com",
                    password: "admin123",
                    role: "superadmin"
                });
                await defaultAdmin.save();
                console.log("[Database] Initial superadmin created (admin@webstoreonline.com / admin123)");
            }
        } catch (seedErr) {
            console.warn("[Database] Initial admin check notice:", seedErr.message);
        }

    } catch (error) {

        console.error(`[Database] Connection failed: ${error.message}`);
        process.exit(1);

    }

};

/**
 * Graceful shutdown handler.
 */
process.on("SIGINT", async () => {

    await mongoose.connection.close();
    console.log("[Database] MongoDB connection closed (SIGINT).");
    process.exit(0);

});

export default connectDB;
