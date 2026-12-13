const getCurrentuser = async (req, res) => {
    try{
        return res.status(200).json(req.user)
    }catch(err){
        console.log(err)
        return res.status(500).json({message:"get cureent user error"})
    }
}

export default getCurrentuser