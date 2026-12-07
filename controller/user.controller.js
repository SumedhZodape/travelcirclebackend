import TripRequestModel from '../models/TripRequest.model.js';
import TripModel from '../models/Trip.model.js';
import UserModel from '../models/User.model.js';
import { generateTripMatches } from '../utils/gemini.js';

export const sendRequest = async (req, res) => {

    try {

        // read query params (tripid)
        // read req body
        // check that trip is exist or not 
        // check that trip status should OPEN only
        // create 

        let tripId = req.params.tripid;
        const { message } = req.body;
        const userId = req.user.id;

        // check request already sent or not

        const existingTripRequest = await TripRequestModel.findOne({ trip: tripId })
        if (existingTripRequest) {
            return res.status(400).json({
                success: false,
                message: "Trip request already exist!"
            })
        }

        const existTrip = await TripModel.findById(tripId);

        if (!existTrip) {
            return res.status(404).json({
                success: false,
                message: "Trip not found!"
            })
        }

        if (existTrip.status !== "OPEN") {
            return res.status(400).json({
                success: false,
                message: "Trip status should be OPEN"
            })
        }

        const createRequest = await TripRequestModel.create({
            trip: tripId,
            requestor: userId,
            receiver: existTrip.creator,
            message
        })

        return res.status(201).json({
            success: true,
            message: "Request sent!"
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error!"
        })
    }

}



// gemini website url: https://aistudio.google.com/api-keys?project=gen-lang-client-0211756118


export const suggestedTrips = async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await UserModel.findById(userId)
            .select("bio hobbies favoritePlaces")
            .lean();

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }

        // start of tomorrow
        const tomorrow = new Date();
        tomorrow.setHours(0, 0, 0, 0);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const trips = await TripModel.find({
            status: "OPEN",
            startDate: { $gte: tomorrow },
            creator: { $ne: userId } // fixed typo: was "creater"
        })
            .sort({ startDate: 1 })
            .limit(100) // keeps token usage under control
            .populate("creator", "name profilePicture")
            .lean();

        if (trips.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No upcoming trips available.",
                data: []
            });
        }

        const result = await generateTripMatches(user, trips);
        const matches = result.matches || [];

        // attach full trip data so the frontend can render cards
        const tripMap = new Map(trips.map((t) => [t._id.toString(), t]));
        const data = matches.map((m) => ({
            tripId: m.tripId,
            score: m.score,
            reason: m.reason,
            trip: tripMap.get(String(m.tripId))
        }));

        return res.status(200).json({
            success: true,
            message: "Fetched suggested trips",
            data
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Server Error!"
        });
    }
}


export const getSentRequest = async (req, res) => {

    try {

        const userId = req.user.id;

        const mySentRequests = await TripRequestModel.find({ requestor: userId }).populate('trip')

        return res.status(201).json({
            success: true,
            message: "Get sent Requests!",
            data: mySentRequests
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error!"
        })
    }

}

export const getReceivedRequest = async (req, res) => {

    try {

        const userId = req.user.id;

        const myReceivedRequests = await TripRequestModel.find({ receiver: userId }).populate('trip requestor')

        return res.status(201).json({
            success: true,
            message: "Get Received Requests!",
            data: myReceivedRequests
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error!"
        })
    }

}

export const updateRequestStatus = async (req, res) => {

    try {

        const { tripRequestId } = req.params;
        const { status } = req.body;

        const updateStatus = await TripRequestModel.findById(tripRequestId)

        updateStatus.status = status;

        await updateStatus.save()

        return res.status(201).json({
            success: true,
            message: `Status updated: ${status}`,
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error!"
        })
    }

}
