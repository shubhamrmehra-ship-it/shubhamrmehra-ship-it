
import { GoogleGenAI, GenerateContentResponse, Chat, Modality } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;
  private chat: Chat | null = null;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private initChat() {
    if (!this.chat) {
      this.chat = this.ai.chats.create({
        model: 'gemini-3-pro-preview',
        config: {
          systemInstruction: 'You are a clean and helpful AI assistant. DO NOT use markdown symbols like asterisks (*), hashtags (#), or backticks (`) in your output. Use plain text and simple line breaks for formatting. Keep your tone professional yet friendly. Always provide up-to-date information using the search tool when needed.',
          temperature: 0.7,
          tools: [{ googleSearch: {} }]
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
        
        // Extract grounding sources if they exist in this chunk
        const groundingChunks = responseChunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
        const sources = groundingChunks?.map(c => ({
          title: c.web?.title || 'Source',
          uri: c.web?.uri || ''
        })).filter(s => s.uri) || [];

        if (responseChunk.text) {
          // Robust cleaning: remove common markdown characters
          const cleanedText = responseChunk.text.replace(/[*#`_~]/g, '');
          yield { text: cleanedText, sources };
        } else if (sources.length > 0) {
          yield { text: '', sources };
        }
      }
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }

  async speak(text: string) {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Speak this clearly: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const arrayBuffer = this.base64ToArrayBuffer(base64Audio);
        const audioBuffer = await this.decodeAudioData(arrayBuffer, audioContext, 24000, 1);
        
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start();
      }
    } catch (error) {
      console.error("TTS Error:", error);
    }
  }

  private base64ToArrayBuffer(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  private async decodeAudioData(
    data: ArrayBuffer,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  resetChat() {
    this.chat = null;
  }
}

export const geminiService = new GeminiService();
