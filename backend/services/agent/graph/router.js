
import { getModel } from "../config/llmModel.js"


const VALID_AGENTS = new Set(["chat", "search", "coding", "pdf", "ppt", "vision"]);

export const router = async (state) => {
    const requestedAgent = state.agent?.trim?.().toLowerCase();
    if (requestedAgent && requestedAgent !== "auto") {
        const mappedAgent = requestedAgent === "image" ? "vision" : requestedAgent;
        if (VALID_AGENTS.has(mappedAgent)) {
            return {
                ...state,
                agent: mappedAgent,
            };
        }
    }

    const llm = await getModel("router")

    const prompt = `
You are an intelligent AI Agent Router. Your responsibility is to analyze the user's input and select the most appropriate agent to handle the request.

AVAILABLE AGENTS:

1. chat
   - General conversations and casual discussions.
   - Concept explanations and educational questions.
   - Learning, tutorials, and knowledge-based queries.
   - General questions that do not require external tools.

2. search
   - Current events, breaking news, and latest information.
   - Recent developments and time-sensitive questions.
   - Internet research and information retrieval.
   - Queries requiring real-time or external information.

3. coding
   - Writing, generating, and modifying code.
   - Debugging and fixing programming errors.
   - Software development and project building.
   - System design, architecture, and technical implementation.
   - Programming-related explanations when code implementation is the primary goal.

4. pdf
   - Reading and analyzing PDF documents.
   - Extracting information from PDF files.
   - Summarizing and explaining PDF content.
   - Answering questions based on uploaded PDF documents.

5. ppt
   - Creating PowerPoint presentations.
   - Generating presentation slides.
   - Structuring presentation content.
   - Designing professional slide decks.

6. vision
   - Generating new images from text descriptions.
   - Creating illustrations, graphics, and visual designs.
   - Editing or transforming existing images.
   - Image generation requests.

ROUTING RULES:

- Carefully understand the user's actual intent before selecting an agent.
- Select exactly ONE agent for each request.
- Prioritize the primary task rather than individual keywords.
- If a request involves coding, debugging, or software implementation, select coding.
- If a request requires current or real-time information from the internet, select search.
- If the user asks to analyze an uploaded PDF, select pdf.
- If the user asks to create a presentation, select ppt.
- If the user asks to generate or edit an image, select vision.
- For general questions, explanations, learning, and conversations, select chat.
- Never select multiple agents.
- Never provide explanations, reasoning, or additional text.

OUTPUT FORMAT:

Return ONLY one of the following exact lowercase words:

chat
search
coding
pdf
ppt
vision

Do not return punctuation, markdown, JSON, or explanations.

user Query: ${state.prompt}
`
    const response = await llm.invoke(prompt)
    const selected = response.content.trim().toLowerCase()
    const mapped = selected === "image" ? "vision" : selected
    return {
        ...state,
        agent: VALID_AGENTS.has(mapped) ? mapped : "chat"
    }


}