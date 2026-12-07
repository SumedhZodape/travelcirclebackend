import express from 'express';
import { createTrip, MyTrips, deleteTrip, updateTrip,
    updateStatus, tripDetails
 } from '../controller/trip.controller.js';
import authMiddleware from '../middleware/auth.middleware.js'

const router = express.Router();

// router api

router.post("/create", authMiddleware, createTrip);
router.get("/mytrips", authMiddleware, MyTrips);
router.delete("/deletetrip/:tripid", authMiddleware, deleteTrip)
router.put("/updatetrip/:tripid", authMiddleware, updateTrip)
router.put("/updatestatus/:tripid", authMiddleware, updateStatus)
router.get("/trip-details/:tripid", authMiddleware, tripDetails)


export default router;