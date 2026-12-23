import { ChatGroq } from "@langchain/groq"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import { ppt } from "../agents/ppt.agent"

const groq = new ChatGroq({
    model: "openai/gpt-oss-120b",
    temperature: 0,
    maxTokens: undefined,
    maxRetries: 2,
    // other params...
})

const gemini = new ChatGoogleGenerativeAI({
    model: "gemini-4-hydrogen",
    temperature: 0,
    maxRetries: 2,
    // other params...
})

export const getModel=async(agent)=>{
    switch(agent){
        case "coding":
            return gemini

        default:
            return groq
    }
}

