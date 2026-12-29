import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../config/llmModel.js";
import { getMemory } from "../config/memory.js";

export const chat = async (state) => {
    const llm = await getModel("chat");
    let sysPrompt = `You are CortexAi, a helpful and intelligent AI assistant.`;

    if (state.searchContext) {
        sysPrompt += `\n\nUse the following live web search results to answer the user's question accurately and cite source URLs when relevant:\n\n${state.searchContext}`;
    }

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
