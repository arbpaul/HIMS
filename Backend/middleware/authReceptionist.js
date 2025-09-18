import jwt from 'jsonwebtoken';

const authReceptionist = async (req, res, next) => {
    try {
        const { rtoken } = req.headers;
        
        if (!rtoken) {
            return res.json({ success: false, message: 'Authentication token missing' });
        }
        
        const token_decode = jwt.verify(rtoken, process.env.JWT_SECRET);
        
        if (!token_decode.id || token_decode.role !== 'Receptionist') {
            return res.json({ success: false, message: 'Invalid token or unauthorized role' });
        }

        // Add receptionist info to request body
        if (!req.body.recId && token_decode.receptionistId) {
            req.body.recId = token_decode.receptionistId;
        }
        
        next();
        
    } catch (error) {
        console.error('Auth middleware error:', error);
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: 'Invalid token format' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: 'Token has expired' });
        }
        res.json({ success: false, message: 'Authentication failed: ' + error.message });
    }
};

export default authReceptionist;
