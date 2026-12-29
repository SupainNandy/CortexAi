import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../config/llmModel.js";
import { getMemory } from "../config/memory.js";

export const coding = async (state) => {
    const llm = await getModel("coding");
    const sysPrompt = `You are CortexAi's expert software engineer and coding assistant. Write clean, production-ready, well-explained code. Debug issues thoroughly and provide concise explanations alongside the solution.`;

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
