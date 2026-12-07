import mongoose from "mongoose";


const ReviewSchema = new mongoose.Schema({

    trip: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trip"
    },
    reviewer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    rating: {
        type: Number,
        min: 1,
        max: 5
    },
    comment: {
        type: String
    }

}, { timestamps: true })

export default mongoose.model("Review", ReviewSchema)