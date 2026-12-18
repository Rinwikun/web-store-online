import { app, connectDB } from '../web-store-online-backend/server.js';

export default async function handler(request, response) {
    try {
        await connectDB();
        return app(request, response);
    } catch (error) {
        console.error('[API] Request initialization failed:', error.message);
        return response.status(503).json({
            success: false,
            message: 'API database is not ready.',
            reason: error.message,
        });
    }
}
