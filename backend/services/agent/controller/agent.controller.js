import axios from "axios"
import { graph } from "../graph/graph.js"
import { addMessage } from "../config/memory.js"


const MODEL_LABELS = {
    chat: "Groq · openai/gpt-oss-120b",
    coding: "Gemini · gemini-4-hydrogen",
    pdf: "Groq · openai/gpt-oss-120b",
    ppt: "Groq · openai/gpt-oss-120b",
    search: "Tavily + openai/gpt-oss-120b",
    vision: "Pollinations.ai · Flux (Free)",
}

export const agent = async (req, res) => {
    try{
        const { prompt, conversationId, agent } = req.body

        await addMessage(conversationId, "user", prompt)

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId, role: "user", content: prompt
        })

        const result = await graph.invoke({
            prompt,
            conversationId,
            agent: agent || "auto",
        })
        
        const response = result.aiResponse
        if (response) {
            await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
                conversationId,
                role: "assistant",
                content: response
            })
        }

        await addMessage(conversationId,"assistant",response)
        
        return res.status(200).json({
            aiResponse: response,
            agent: result.agent,
            model: MODEL_LABELS[result.agent] || "Groq · openai/gpt-oss-120b",
        })
    }
    catch(err){
         console.log(err)
         return res.status(500).json({message:`agent error${err}`})
    }
}