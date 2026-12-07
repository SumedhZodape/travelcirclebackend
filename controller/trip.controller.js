import TripModel from '../models/Trip.model.js'
import TripRequestModel from '../models/TripRequest.model.js';


// Create a trip
export const createTrip = async (req, res) => {

    try {
        const { destination, dateType, startDate, endDate,
            duration, travelModes, hotelPreference, budget,
            description
        } = req.body;


        if (!destination.name || !destination.city || !destination.state
            || !destination.country || !destination.pincode
        ) {
            return res.status(400).json({
                success: false,
                message: "name, city, state, country and pincode are mandetory!"
            })
        }

        const trip = await TripModel.create({
            creator: req.user.id,
            destination: {
                name: destination.name,
                city: destination.city,
                state: destination.state,
                country: destination.country,
                pincode: destination.pincode
            },
            dateType,
            startDate,
            endDate,
            duration: {
                days: duration.days,
                nights: duration.nights
            },
            travelModes,
            hotelPreference,
            budget: {
                min: budget.min,
                max: budget.max
            },
            description
        })

        res.status(201).json({
            success: true,
            message: "Trip Created!",
            data: trip
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            success: false,
            message: "Server Error!"
        })
    }

}

// get my trips
export const MyTrips = async (req, res) => {

    try {
        const userID = req.user.id;

        const trips = await TripModel.find({ creator: userID })

        res.status(200).json({
            success: true,
            message: "Fetched trips!",
            data: trips
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error!"
        })
    }
}

// delete trips
export const deleteTrip = async (req, res) =>{

    try {
        
        // trip id,
        // validation - status = OPEN
        // delete from db
        // send res

        const tripId = req.params.tripid;

        if(!tripId){
            return res.status(400).json({
                success: false,
                message: "Invalid trip id!"
            })
        }


        const deteledTrip = await TripModel.findByIdAndDelete(tripId)

        return res.status(200).json({
            success: true,
            message: "Trip deleted!"
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error!"
        })
    }

}

// update trip
export const updateTrip = async(req, res) =>{

    try {

        // read query params (trip id)
        // read payload from req.body
        // check existing trip based trip id
        // if available then check validation
        // update 

        const tripId = req.params.tripid;

        const { destination, dateType, startDate, endDate,
            duration, travelModes, hotelPreference, budget,
            description
        } = req.body;


        const existingTrip = await TripModel.findById(tripId);

        if(!existingTrip){
            return res.status(404).json({
                success: false,
                message: "Trip not found!"
            })
        }
        existingTrip.destination = {
                name: destination.name,
                city: destination.city,
                state: destination.state,
                country: destination.country,
                pincode: destination.pincode
        }
        existingTrip.dateType = dateType;
        existingTrip.startDate = startDate;
        existingTrip.endDate = endDate;
        existingTrip.duration = {
                days: duration.days,
                nights: duration.nights
        };
        existingTrip.travelModes = travelModes;
        existingTrip.hotelPreference = hotelPreference;
        existingTrip.budget = {
                min: budget.min,
                max: budget.max
        };
        existingTrip.description = description;

        await existingTrip.save();

        return res.status(200).json({
            success: true,
            message: "Trip Updated!",
            data: existingTrip
        })

        
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error!"
        })        
    }

}

// update status 
export const updateStatus = async(req, res) => {

    try {
        
        // read query params (tripid)
        // read payload
        // check trip exist or not
        // update status

        const tripid = req.params.tripid;

        const { status } = req.body;

        const existingTrip = await TripModel.findById(tripid);

        if(!existingTrip){
            return res.status(404).json({
                success: false,
                message: "Trip not found!"
            })
        }

        existingTrip.status = status;
        await existingTrip.save()

        return res.status(200).json({
            success: true,
            message: `Status updated to ${status}`
        })


    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error!"
        })
    }

}


// Trip Details
export const tripDetails = async(req, res) => {

    try {

        const tripid = req.params.tripid;


        const tripInfo = await TripModel.findById(tripid).populate('creator');

        if(!tripInfo){
            return res.status(404).json({
                success: false,
                message: "Trip not found!"
            })
        }

        const tripRequests = await TripRequestModel.find({trip: tripid}).populate('requestor')


        return res.status(200).json({
            success: true,
            message: `Trip Details`,
            data: {
                trip: tripInfo,
                tripRequests
            }
        })


    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Server Error!",
        })
    }

}