
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;
  private chat: Chat | null = null;

  constructor() {
    // Use the API key provided by the environment
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private initChat() {
    if (!this.chat) {
      this.chat = this.ai.chats.create({
        model: 'gemini-3-pro-preview',
        config: {
          systemInstruction: 'You are a highly intelligent and helpful AI assistant powered by Gemini 3. Provide concise, accurate, and friendly responses. Use markdown formatting to make your answers easy to read.',
          temperature: 0.7,
        },
      });
    }
    return this.chat;
  }

  async *sendMessageStream(message: string) {
    const chatSession = this.initChat();
    try {
      const streamResponse = await chatSession.sendMessageStream({ message });
      for await (const chunk of streamResponse) {
        const responseChunk = chunk as GenerateContentResponse;
        if (responseChunk.text) {
          yield responseChunk.text;
        }
      }
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }

  resetChat() {
    this.chat = null;
  }
}

export const geminiService = new GeminiService();
