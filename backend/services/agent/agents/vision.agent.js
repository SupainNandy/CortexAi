// Uses Pollinations.ai free image generation API (no API key required)
export const vision = async (state) => {
    try {
        const prompt = (state.prompt || "").trim();
        if (!prompt) {
            return {
                ...state,
                aiResponse: "Please provide a prompt describing the image you want to generate.",
            };
        }

        const encodedPrompt = encodeURIComponent(prompt);
        const seed = Math.floor(Math.random() * 1000000);
        const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true&seed=${seed}`;

        return {
            ...state,
            aiResponse: `![Generated Image](${imageUrl})`,
        };
    } catch (err) {
        console.error("Vision agent error:", err?.message || err);
        return {
            ...state,
            aiResponse: `Image generation failed: ${err?.message || "Unknown error"}`,
        };
    }
};
