import jwt from 'jsonwebtoken';

const generateToken = (id) => {
    // If JWT_SECRET is not in .env, use a fallback for development only
    const secret = process.env.JWT_SECRET || 'fallback_secret_for_development_only';
    
    return jwt.sign({ id }, secret, {
        expiresIn: '1d', // Token expires in 1 day
    });
};

export default generateToken;
