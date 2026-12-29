import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../config/llmModel.js";
import { getMemory } from "../config/memory.js";

export const pdf = async (state) => {
    const llm = await getModel("pdf");
    const sysPrompt = `You are CortexAi's PDF document assistant. Help users summarize, analyze, extract key points, and draft well-structured PDF-ready documents using clean headings, bullet points, and tables.`;

    const history = await getMemory(state.conversationId);
    const messages = [new SystemMessage(sysPrompt)];

    history.forEach((msg) => {
        if (!msg || !msg.content) return;
        if (msg.role === "user") {
            messages.push(new HumanMessage(msg.content));
        } else {
            messages.push(new AIMessage(msg.content));
        }
    });

    messages.push(new HumanMessage(state.prompt));

    const response = await llm.invoke(messages);

    return {
        ...state,
        aiResponse: response.content,
    };
};
