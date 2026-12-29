import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export const searchagent = async (state) => {
  try {
    const tavilyRes = await axios.post("https://api.tavily.com/search", {
      api_key: process.env.TAVILY,
      query: state.prompt,
      search_depth: "basic",
      include_answer: true,
      max_results: 5,
    });

    const data = tavilyRes.data;
    const sources = (data.results || [])
      .map((r, i) => `${i + 1}. ${r.title}\n   URL: ${r.url}\n   ${r.content}`)
      .join("\n\n");

    const searchContext = `Tavily Summary: ${data.answer || "N/A"}\n\nSearch Results:\n${sources}`;

    return {
      ...state,
      searchContext,
    };
  } catch (err) {
    console.error("Search agent error:", err?.response?.data || err.message);
    return {
      ...state,
      searchContext: `Search failed: ${err?.response?.data?.detail || err.message}`,
    };
  }
};
