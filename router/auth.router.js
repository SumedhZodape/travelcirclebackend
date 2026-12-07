import express from 'express';
import { register, login, MyProfile, generateNewTokens } from '../controller/auth.controller.js';
import upload from '../middleware/upload.middleware.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

// router


router.post("/register", upload.single('profilePicture'), register);
router.post("/login", login)
router.get('/myprofile', authMiddleware, MyProfile)
router.post('/generate-token', authMiddleware, generateNewTokens)


export default router;