import {getAuth}  from "firebase-admin/auth"
import app from "../config/firebase.js"
import mongoose from "mongoose"
import User from "../models/user.model.js"
import redis from "../../../shared/redis/redis.js"
export const login = async (req,res)=>{
    try{
        const {token} = req.body

        const decode = await getAuth(app).verifyIdToken(token)
        
        let user = await User.findOne({
            firebaseUid: decode.uid
        })

        if(!user){
            user = await User.create({
                firebaseUid: decode.uid,
                name: decode.name,
                email: decode.email,
                avtar: decode.picture
            })
        }

        const sessionId=crypto.randomUUID()
        await redis.set(`session-${sessionId}` ,JSON.stringify({
            userId: user._id,
            name:user.name,
            email:user.email,
            avatar:user.avatar
        }),"EX",7*24*60*60)


        res.cookie("session",sessionId,{
            httpOnly:true,
            secure:false,
            sameSite:"strict",
            maxAge:7*24*12*60*60*1000
        })

        return res.status(200).json(user)

    }catch(error){
        return res.status(500).json({message:"login error"})
    }
}


export const logout = async (req,res)=>{
    try{
        const sessionId= req.cookie?.session
        await redis.del(`session-${sessionId}`)
        res.clearCookie("session")
        return res.status(200).json({message:"Logout successfuly"})
    }catch(err){
        console.log(err)
    }
}