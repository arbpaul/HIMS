import jwt from "jsonwebtoken";
import { AppDataSource } from '../config/database.js';
import { User } from '../entities/User.js';

// Doctor authentication middleware
const authDoctor = async (req, res, next) => {
    try {
        const { dtoken } = req.headers;
        
        if (!dtoken) {
            return res.json({ success: false, message: 'Not Authorized Login Again' });
        }
        
        const token_decode = jwt.verify(dtoken, process.env.JWT_SECRET);
        
        if (!token_decode.id || token_decode.role !== 'Doctor') {
            return res.json({ success: false, message: 'Not Authorized Login Again' });
        }

        // Validate doctor in database
        const userRepository = AppDataSource.getRepository(User);
        const doctorUser = await userRepository.findOne({
            where: { 
                id: token_decode.id,
                role: 'Doctor',
                is_active: true
            },
            relations: ['doctor']
        });

        if (!doctorUser || !doctorUser.doctor) {
            return res.json({ success: false, message: 'Not Authorized Login Again' });
        }

        // Add doctor info to request
        req.doctor = {
            id: doctorUser.doctor.id,
            userId: doctorUser.id,
            email: doctorUser.email,
            name: doctorUser.name
        };
        
        next();
        
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: 'Not Authorized Login Again' });
    }
};

export default authDoctor;
