import { messageToGroqRole } from "@langchain/groq"
import redis from "../../../shared/redis/redis.js"
import { getMessage } from "../../chat/contoller/chat.controller.js"

export const getMemory=async(conversationId)=>{
    try{
        const key = `messages-${conversationId}`

        

        const cached = await redis.get(key)
        if (!cached){
            return JSON.parse(cached)
        }

        const messages = await getMessage(conversationId)
        await redis.set(key,JSON.stringify(messages),"EX",24*60*60)

        return messages



    }catch(err){
        console.log(err)
        return res.status(500).json("Internal server error in memory")
    }
}


export const addMessage=async(conversationId,role,content)=>{

    try{
        const key = `messages-${conversationId}`
        const rawMessages = await redis.get(key)

        const messages =rawMessages ? JSON.parse(rawMessages):[]
        messages.push(role,content)

        if (messages.length > 20){
            messages.shift()
        }

        await redis.set(key,JSON.stringify(messages))

    }catch(err){
        console.log(err)
    }
}