import express from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import {getConversation, getChatHistory} from '../controller/message.controller.js'

const router = express.Router()


router.get("/conversations", authMiddleware, getConversation)
router.get("/:tripId/:otherUserId", authMiddleware, getChatHistory)

export default router;