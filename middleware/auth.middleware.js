import jwt from 'jsonwebtoken';
import UserModel from '../models/User.model.js'

export default async (req, res, next) => {
    // logic
    // read headers 

    try {
        let token = req.headers?.authorization?.split(" ")[1]

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authorization token is required!"
            })
        }

        const decoded = jwt.verify(token, process.env.SECRET_KEY);

        let existUser = await UserModel.findById(decoded._id);

        if (!existUser) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized!"
            })
        }

        req.user = {
            id: decoded._id
        }

        next()

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Invalid Token!"
        })

    }

}