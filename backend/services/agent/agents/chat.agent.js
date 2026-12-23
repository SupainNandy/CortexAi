import { getModel } from "../config/llmModel.js"

export const chat = async(state)=>{

    const llm = await getModel("chat")
    const sysPrompt = `
    You ate CortexAi, you are a smartest ai
    `
    const respone = await llm.invoke([
        {
            "role":"system",
            "content":sysPrompt
        },
        {
            "role":"human",
            "content":state.prompt
        }
    ])


    return {
        ...state,
        aiResponse: respone.content
    }
    
}