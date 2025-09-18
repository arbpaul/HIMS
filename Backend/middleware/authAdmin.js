import jwt from "jsonwebtoken";
import { AppDataSource } from '../config/database.js';
import { User } from '../entities/User.js';

// Database-based admin authentication middleware
const authAdmin = async (req, res, next) => {
    try {
        const { atoken } = req.headers;
        
        if (!atoken) {
            return res.json({ success: false, message: 'Not Authorized Login Again' });
        }

        // Verify JWT token
        const token_decode = jwt.verify(atoken, process.env.JWT_SECRET);
        
        if (!token_decode.userId || !token_decode.email || token_decode.role !== 'Admin') {
            return res.json({ success: false, message: 'Not Authorized Login Again' });
        }

        // Validate user in database
        const userRepository = AppDataSource.getRepository(User);
        const adminUser = await userRepository.findOne({
            where: { 
                id: token_decode.userId,
                email: token_decode.email,
                role: 'Admin',
                is_active: true
            }
        });

        if (!adminUser) {
            return res.json({ success: false, message: 'Not Authorized Login Again' });
        }

        // Add admin user info to request for use in controllers
        req.admin = {
            id: adminUser.id,
            email: adminUser.email,
            name: adminUser.name,
            role: adminUser.role
        };
        
        next();
        
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: 'Not Authorized Login Again' });
    }
};

export default authAdmin;
