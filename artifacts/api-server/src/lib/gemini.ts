import { GoogleGenAI, Modality } from "@google/genai";

let _ai: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (_ai) return _ai;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY must be set for Dhwani Homes design generation.");
  }
  _ai = new GoogleGenAI({ apiKey });
  return _ai;
}

export interface GeneratedImage {
  base64: string;
  mimeType: string;
}

export async function generateDesignImage(prompt: string): Promise<GeneratedImage> {
  const response = await getAi().models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const candidates = response.candidates ?? [];
  for (const candidate of candidates) {
    const parts = candidate.content?.parts ?? [];
    for (const part of parts) {
      const inline = part.inlineData;
      if (inline?.data) {
        return {
          base64: inline.data,
          mimeType: inline.mimeType ?? "image/png",
        };
      }
    }
  }

  throw new Error("Gemini did not return an image. Try a different prompt.");
}
