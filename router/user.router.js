import express from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import { sendRequest, suggestedTrips,
    getSentRequest, getReceivedRequest,
    updateRequestStatus
 } from '../controller/user.controller.js'

const router = express.Router(); 


router.post("/send-request/:tripid", authMiddleware, sendRequest)
router.get("/suggested-trips", authMiddleware, suggestedTrips)
router.get("/get-sent-requests", authMiddleware, getSentRequest)
router.get("/get-receive-requests", authMiddleware, getReceivedRequest)
router.put("/update-status/:tripRequestId", authMiddleware, updateRequestStatus)


export default router;