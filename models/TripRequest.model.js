import mongoose from "mongoose";

const TripRequestSchema = new mongoose.Schema({
    trip: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trip"
    },
    requestor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    message: String,
    status: {
        type: String,
        enum: [
            "PENDING",
            "ACCEPTED",
            "REJECTED",
            "CANCLLED"
        ],
        default: "PENDING"
    }
})


export default mongoose.model("TripRequest", TripRequestSchema)