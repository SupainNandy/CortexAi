import Conversation from "../models/conversation.model.js"
import Message from "../models/message.model.js"
import redis from "../../../shared/redis/redis.js"
export const createConversation=async(req,res)=>{
    try{
        const userId = req.headers["x-user-id"]
        console.log("userid: ",userId)
        const conversation = await Conversation.create({
            userId:userId
        })

        return res.status(200).json(conversation)
    }catch(err){
        console.log(err)
        res.status(500).json({message:"Create conversation error"})
    }
}

//Get Conversation
export const getConversation=async(req,res)=>{
    try{
        const userId = req.headers["x-user-id"]
        console.log("userid: ",userId)
        const conversation = await Conversation.find({
            userId:userId
        }).sort({createdAt:-1})

        return res.status(200).json(conversation)
    }catch(err){
        console.log(err)
        res.status(500).json({message:"Get conversation error"})
    }
}

//Upadte conversation title

export const updateCoversation=async(req,res)=>{
    try{
        const {conversationId,title} = req.body

        const conversation = await Conversation.findByIdAndUpdate(
            conversationId,
            { title },
            { new: true }
        )

        return res.status(200).json(conversation)

    }catch(err){
        console.log(err)
        res.status(500).json({message:'update conversation error'})
    }
}

//Save message
export const saveMessage=async(req,res)=>{
    try{
        const {conversationId,role,content} = req.body

        const message = await Message.create({
            conversationId,
            role,
            content
        })

        return res.status(200).json(message)

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Save message error"})
    }
}

//GEt  message
export const getMessage=async(req,res)=>{
    try{
        const message = await Message.find({
            conversationId: req.params.conversationId
        }).sort({createdAt:-1})

        return res.status(200).json(message)

    }catch(err){
        return res.status(500).json({message:"Get message error"})
    }
}

// Delete conversation and its messages
export const deleteConversation=async(req,res)=>{
    try{
        const { conversationId } = req.params
        await Message.deleteMany({ conversationId })
        await Conversation.findByIdAndDelete(conversationId)
        await redis.del(`messages-${conversationId}`)
        return res.status(200).json({ message: "Conversation deleted" })
    }catch(err){
        console.log(err)
        return res.status(500).json({ message: "Delete conversation error" })
    }
}