/**
 * NANO_HABITS - Gemini Service (Frontend Client)
 *
 * This service now proxies all AI calls through the backend API
 * to keep the API key secure and enable rate limiting.
 */

import { UserData, Message } from "../types";

const API_BASE = '/api';

// --- Helper for API calls ---
async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.message || error.error || 'API request failed');
  }

  return response.json();
}

// --- 1. IMAGE ANALYSIS ---
export const analyzeUserImage = async (base64Image: string, mimeType: string = 'image/jpeg'): Promise<string> => {
  try {
    const result = await apiCall<{ success: boolean; analysis: string }>('/analyze', {
      method: 'POST',
      body: JSON.stringify({ image: base64Image, mimeType })
    });
    return result.analysis;
  } catch (e) {
    console.error('Analyze Error:', e);
    return "Visual cortex connection failed.";
  }
};

// --- 2. FAST RESPONSE (System Status) ---
export const getQuickStatus = async (): Promise<string> => {
  try {
    const result = await apiCall<{ success: boolean; status: string }>('/status');
    return result.status;
  } catch (e) {
    return "SYSTEM ONLINE";
  }
};

// --- 3. THINKING MODE PROTOCOL ---
export const generateDeepProtocol = async (userData: UserData): Promise<string> => {
  try {
    const result = await apiCall<{ success: boolean; protocol: string }>('/chat/protocol', {
      method: 'POST',
      body: JSON.stringify({ userData })
    });
    return result.protocol;
  } catch (error) {
    console.error("Protocol Error:", error);
    return "Neural overload. Computational budget exceeded.";
  }
};

// --- 4. CHATBOT ---
export const chatWithOracle = async (history: Message[], newMessage: string): Promise<{ text: string; sources?: any[] }> => {
  try {
    const result = await apiCall<{ success: boolean; text: string; sources?: any[] }>('/chat', {
      method: 'POST',
      body: JSON.stringify({ history, message: newMessage })
    });
    return { text: result.text, sources: result.sources };
  } catch (e) {
    console.error("Chat Error", e);
    return { text: "Connection unstable. Re-aligning neural link..." };
  }
};

// --- 5. SEARCH GROUNDING ---
export const searchBioTrends = async (query: string): Promise<{ text: string; sources?: any[] }> => {
  try {
    const result = await apiCall<{ success: boolean; text: string; sources?: any[] }>('/chat/search', {
      method: 'POST',
      body: JSON.stringify({ query })
    });
    return { text: result.text, sources: result.sources };
  } catch (e) {
    console.error('Search Error:', e);
    return { text: "Search uplink offline.", sources: [] };
  }
};

// --- 6. IMAGE GENERATION ---
export const generateFutureSelf = async (prompt: string, size: string = "1K", aspectRatio: string = "1:1"): Promise<string | null> => {
  try {
    const result = await apiCall<{ success: boolean; image?: string; error?: string }>('/image/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt, size, aspectRatio })
    });
    return result.image || null;
  } catch (e) {
    console.error("Image Gen Error:", e);
    return null;
  }
};

// --- 7. IMAGE EDITING ---
export const editUserImage = async (base64Image: string, prompt: string, mimeType: string = 'image/jpeg'): Promise<string | null> => {
  try {
    const result = await apiCall<{ success: boolean; image?: string; error?: string }>('/image/edit', {
      method: 'POST',
      body: JSON.stringify({ image: base64Image, prompt, mimeType })
    });
    return result.image || null;
  } catch (e) {
    console.error("Image Edit Error:", e);
    return null;
  }
};

// --- 8. LEAD CAPTURE ---
export const captureLead = async (email: string, userData?: UserData, bioAnalysis?: string): Promise<{ success: boolean; id?: string }> => {
  try {
    const result = await apiCall<{ success: boolean; id?: string; message?: string }>('/leads', {
      method: 'POST',
      body: JSON.stringify({ email, userData, bioAnalysis })
    });
    return { success: result.success, id: result.id };
  } catch (e) {
    console.error("Lead Capture Error:", e);
    return { success: false };
  }
};

// --- 9. SAVE/GET RESULT (for deep links) ---
export const saveResult = async (data: {
  email?: string;
  userData: UserData;
  bioAnalysis?: string;
  bioAgeDecay: number;
  bioAgeOptimized: number;
  imageDecay?: string;
  imageOptimized?: string;
}): Promise<{ success: boolean; id?: string; shareUrl?: string }> => {
  try {
    const result = await apiCall<{ success: boolean; id: string; shareUrl: string }>('/results', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return result;
  } catch (e) {
    console.error("Save Result Error:", e);
    return { success: false };
  }
};

export const getResult = async (id: string): Promise<any | null> => {
  try {
    const result = await apiCall<{ success: boolean; result: any }>(`/results/${id}`);
    return result.result;
  } catch (e) {
    console.error("Get Result Error:", e);
    return null;
  }
};

// Export a dummy ai object for compatibility (LiveSession uses it directly)
// TODO: Create a dedicated WebSocket endpoint for LiveSession
export const ai = null;
