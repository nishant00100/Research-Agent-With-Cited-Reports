import { tavily } from "@tavily/core";

// Search the web using Tavily
export async function searchWeb(query, topic = "general", maxResults = 5) {
  // Check whether the API key is available
  if (!process.env.TAVILY_API_KEY) {
    throw new Error("Tavily API key is missing in the .env file");
  }

  // Create Tavily client
  const client = tavily({
    apiKey: process.env.TAVILY_API_KEY
  });

  // Perform web search
  const response = await client.search(query, {
    searchDepth: "basic",
    topic: topic,
    maxResults: maxResults,
    includeAnswer: false,
    includeRawContent: false,
    includeFavicon: true
  });

  return response;
}
