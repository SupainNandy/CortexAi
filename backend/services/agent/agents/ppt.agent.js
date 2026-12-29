import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../config/llmModel.js";
import { getMemory } from "../config/memory.js";

export const ppt = async (state) => {
    const llm = await getModel("ppt");
    const sysPrompt = `You are CortexAi's presentation designer. Create clear, professional, slide-by-slide PowerPoint outlines with a slide title, concise bullet points, and optional speaker notes for each slide.`;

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
