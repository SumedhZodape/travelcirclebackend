import TripModel from "../models/Trip.model.js"
import TripRequestModel from "../models/TripRequest.model.js"
import MessageModel from "../models/Message.model.js"

const getAcceptedConversation = async (tripId, userId, otherUserId) => {
    try {

        const trip = await TripModel.findById(tripId).select("_id creator destination").lean()

        if (!trip) {
            return null
        }

        const request = await TripRequestModel.findOne({
            trip: tripId,
            status: "ACCEPTED",
            $or: [
                {
                    requestor: userId, receiver: otherUserId
                },
                {
                    requestor: otherUserId, receiver: userId
                }
            ]
        }).lean()

        if (!request) {
            return null
        }



        return { trip, request }


    } catch (error) {
        return null
    }
}


export const getConversation = async (req, res) => {
    try {

        const userId = req.user.id;

        const requests = await TripRequestModel.find({
            status: "ACCEPTED",
            $or: [
                { requestor: userId },
                { receiver: userId }
            ]
        })
            .populate("trip", "creator destination startDate endDate status")
            .populate("requestor", "name profilePicture")
            .populate("receiver", "name profilePicture")
            .lean()



        // key : ${trip._id}:${otherUser._id}
        // value: {
        //         tripId: trip._id,
        //         trip,
        //         user: otherUser
        //     }
        const conversationsMap = new Map();


        for (const request of requests) {
            console.log(request)

            const trip = request.trip;
            const creatorId = trip.creator?.toString()

            if (!creatorId || ![request.requestor._id.toString(),
            request.receiver._id.toString()].includes(creatorId)) {
                continue
            }

            const otherUser = request.requestor._id.toString() === userId ? request.receiver : request.requestor;

            if (otherUser._id.toString() === userId) continue

            const key = `${trip._id}:${otherUser._id}`;

            conversationsMap.set(key, {
                tripId: trip._id,
                trip,
                user: otherUser
            })

        }

        const conversations = await Promise.all(
            [...conversationsMap.values()].map(async (conversation) => {
                const { tripId, trip, user } = conversation;
                const otherUserId = user.id;

                const [lastMessage, unreadCount] = await Promise.all([
                    MessageModel.findOne({
                        trip: tripId,
                        $or: [
                            { sender: userId, receiver: otherUserId },
                            { sender: otherUserId, receiver: userId }
                        ]
                    }).sort({ createdAt: -1 })
                        .lean(),

                    MessageModel.countDocuments({
                        trip: tripId,
                        sender: otherUserId,
                        receiver: userId,
                        read: false
                    })
                ])

                return {
                    tripId,
                    trip,
                    user,
                    lastMessage,
                    unreadCount
                }
            })
        )

        conversations.sort((a, b) => {
            const aTime = a.lastMessage?.createdAt ?
                new Date(a.lastMessage.createdAt).getTime() : 0

            const bTime = b.lastMessage?.createdAt ?
                new Date(b.lastMessage.createdAt).getTime() : 0

            return bTime - aTime;    
        })

        return res.status(200).json({
            success: true,
            data: conversations
        })



    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error!",
        })
        console.log(error)
    }
}


export const getChatHistory = async (req, res) =>{
    try {

        const userId = req.user.id;
        const { tripId, otherUserId } = req.params;

        const conversation = await getAcceptedConversation(tripId, userId, otherUserId)


        if(!conversation){
            return res.status(403).json({
                success: false,
                message: "You do not have access to this conversation."
            })
        }

        const messages = await MessageModel.find({
            trip: tripId,
            $or: [
                { sender: userId, receiver:  otherUserId},
                { sender: otherUserId, receiver:  userId},
            ]
        }).sort({createdAt: 1})
        .populate("sender", "name profilePicture")
        .populate("receiver", "name profilePicture")
        .lean()

        await MessageModel.updateMany(
            {
                trip:tripId,
                sender: otherUserId,
                receiver: userId,
                read: false
            },
            {
                $set: {
                    read: true,
                    readAt: new Date()
                }
            }
        );

        return res.status(200).json({
            success: true,
            data: messages
        })
        
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server Error!",
        })
    }
}
