import { GoogleGenAI, Content, Part } from "@google/genai";
import { UserData, Message } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- 1. IMAGE ANALYSIS (Gemini 3 Pro) ---
export const analyzeUserImage = async (base64Image: string, mimeType: string = 'image/jpeg'): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Image } },
          { text: "Analyze this face for biological markers of stress, sleep deprivation, and hydration. Be brief, clinical, and futuristic (NGX Labs style). Output a short diagnostic summary." }
        ]
      }
    });
    return response.text || "Analysis complete. Markers identified.";
  } catch (e) {
    console.error(e);
    return "Visual cortex connection failed.";
  }
};

// --- 2. FAST RESPONSE (Gemini 2.5 Flash Lite) ---
export const getQuickStatus = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: "Generate a short, cool, futuristic system status message (e.g., 'Core Online', 'Synapse firing'). Max 5 words."
    });
    return response.text || "SYSTEM READY";
  } catch (e) {
    return "SYSTEM ONLINE";
  }
};

// --- 3. THINKING MODE PROTOCOL (Gemini 3 Pro + Thinking) ---
export const generateDeepProtocol = async (userData: UserData): Promise<string> => {
  try {
    const prompt = `Generate a highly detailed, scientific, step-by-step bio-optimization protocol for a user with:
    Sleep: ${userData.sleep}h, Stress: ${userData.stress}/10, Nutrition: ${userData.nutrition}.
    Focus on molecular mechanisms, circadian biology, and supplement stacks.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }, // Max thinking for deep reasoning
      }
    });
    return response.text || "Protocol generation failed.";
  } catch (error) {
    console.error("Thinking Error:", error);
    return "Neural overload. Computational budget exceeded.";
  }
};

// --- 4. CHATBOT (Gemini 3 Pro) ---
export const chatWithOracle = async (history: Message[], newMessage: string): Promise<{text: string, sources?: any[]}> => {
  try {
    // Convert app history to Gemini Content format
    const contents: Content[] = history
        .filter(m => m.type !== 'status' && m.type !== 'protocol') // Filter out system status/special messages
        .map(m => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }] as Part[]
        }));

    // Add the new message
    contents.push({
        role: 'user',
        parts: [{ text: newMessage }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: contents,
      config: {
        systemInstruction: "You are ORACLE, an advanced bio-AI. Be helpful, scientific, but slightly cryptic/futuristic. Keep answers concise unless asked for detail.",
      }
    });
    return { text: response.text || "..." };
  } catch (e) {
    console.error("Chat Error", e);
    return { text: "Connection unstable. Re-aligning neural link..." };
  }
};

// --- 5. SEARCH GROUNDING (Gemini 2.5 Flash + Google Search) ---
export const searchBioTrends = async (query: string): Promise<{text: string, sources?: any[]}> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    return { text: response.text || "No data found.", sources };
  } catch (e) {
    console.error(e);
    return { text: "Search uplink offline." };
  }
};

// --- 6. IMAGE GENERATION (Gemini 3 Pro Image) ---
export const generateFutureSelf = async (prompt: string, size: string = "1K", aspectRatio: string = "1:1"): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          imageSize: size as any,
          aspectRatio: aspectRatio as any
        }
      }
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (e) {
    console.error("Image Gen Error:", e);
    return null;
  }
};

// --- 7. IMAGE EDITING (Gemini 2.5 Flash Image) ---
export const editUserImage = async (base64Image: string, prompt: string, mimeType: string = 'image/jpeg'): Promise<string | null> => {
  try {
    // Remove header if present to get pure base64
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Specifically requested for editing
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: cleanBase64 } },
          { text: prompt }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    return null;
  } catch (e) {
    console.error("Image Edit Error:", e);
    return null;
  }
};

export { ai };