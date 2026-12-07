import mongoose from "mongoose";


const tripSchema = new mongoose.Schema({

    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }, 
    destination: {
        name: {
            type: String,
            required: true
        },
        city: {
            type: String,
            required: true
        },
        state: {
            type: String,
            required: true
        },
        country: {
            type: String,
            required: true
        },
        pincode: {
            type: String,
            required: true
        }
    },
    dateType: {
        type: String,
        enum: ["EXACT", "FLEXIBLE"],
        requied: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    duration: {
        days: {
            type: Number,
            requied: true,
            min: 1
        },
        nights: {
            type: Number,
            requied: true,
            min: 0
        }
    },
    travelModes: {
        type: String,
        enum: ["FLIGHT", "TRAIN", "BUS", "CAR", "OTHER"]
    },
    hotelPreference: {
        type: String,
        enum: [
            "NO_PREFERENCE", 
            "2_STAR",
            "3_STAR",
            "4_STAR",
            "5_STAR"
        ],
        default: "NO_PREFERENCE"
    },
    budget: {
        min: {
            type: Number,
            required: true,
            min: 0
        },
        max: {
            type: Number,
            required: true,
            min: 0
        },
    },
    description: String,
    status: {
        type: String,
        enum: [
            "OPEN",
            "FULL",
            "CLOSED",
            "COMPLETED"
        ],
        default: "OPEN"
    }

}, { timestamps: true })


export default mongoose.model("Trip", tripSchema)