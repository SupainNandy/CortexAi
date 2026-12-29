import api from "../../utils/axios"
import { API_ENDPOINTS } from "../config/apiEndpoints"

const getCurrentUser=async()=>{
    try{
        const {data} = await api.get(API_ENDPOINTS.AUTH.ME)
        return data

    }catch(err){
        console.log(err)
    }
}

export default getCurrentUser