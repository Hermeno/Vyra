// hire we will call api to get ia response generate
import { IA_API_URL } from "@env";

export async function getIAResponse(query: string): Promise<string> {
  try {
    const response = await fetch(`${IA_API_URL}/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      throw new Error(`IA API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error("Error fetching IA response:", error);
    throw error;
  }
}   


// and this IA must help help user to answer questions about quizzes and general knowledge, so we can have a chat interface in the app, export async function getIAChatResponse(messages: Array<{ role: string; content: string }>): Promise<string> {
export async function getIAChatResponse(messages: Array<{ role: string; content: string }>): Promise<string> {
  try {
    const response = await fetch(`${IA_API_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      throw new Error(`IA API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error("Error fetching IA chat response:", error);
    throw error;
  }
}   



// this ia must help people to find good friend with same characteristics, so we can have a friend finder interface in the app, export async function getFriendMatchResponse(profile: { name: string; interests: string[]; personalityTraits: string[] }): Promise<string> {
export async function getFriendMatchResponse(profile: { name: string; interests: string[]; personalityTraits: string[] }): Promise<string> {
  try {
    const response = await fetch(`${IA_API_URL}/friend-match`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ profile }),
    });

    if (!response.ok) {
      throw new Error(`IA API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error("Error fetching friend match response:", error);
    throw error;
  }
}