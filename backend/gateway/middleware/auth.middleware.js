import { json } from "express"
import redis from "../../shared/redis/redis.js"

const protect = async(req,res,next)=>{
    try{
        const sessionId = req.cookies?.session

        if (!sessionId){
            return res.status(404).json({message:"Unauthorize"})

        }
        const session =await redis.get(`session-${sessionId}`)

        if (!session){
            res.status(400).json("session expire")
        }

        req.user=JSON.parse(session)

        next()

    }catch(err){
        console.log(err)
        return res.status(500).json({message:"Protected error"})
    }
}

export default protect