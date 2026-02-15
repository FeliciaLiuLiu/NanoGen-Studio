import { GoogleGenAI } from "@google/genai";
import { GenerationResult } from "../types";

// Helper to remove data URL prefix for API calls if necessary
const cleanBase64 = (dataUrl: string) => {
  return dataUrl.split(',')[1] || dataUrl;
};

// Helper to extract mime type
const getMimeType = (dataUrl: string) => {
  const match = dataUrl.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
  return match ? match[1] : 'image/png';
};

// Helper to calculate best aspect ratio from image data
const getBestAspectRatio = (dataUrl: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      
      if (!w || !h) {
          resolve("1:1");
          return;
      }
      
      const ratio = w / h;

      // Gemini 3 Pro Image supported aspect ratios
      const supported = [
        { id: "1:1", val: 1.0 },
        { id: "3:4", val: 0.75 },
        { id: "4:3", val: 1.333 },
        { id: "9:16", val: 0.5625 },
        { id: "16:9", val: 1.777 }
      ];

      // Find closest supported ratio
      const best = supported.reduce((prev, curr) => {
        return (Math.abs(curr.val - ratio) < Math.abs(prev.val - ratio) ? curr : prev);
      });

      resolve(best.id);
    };
    img.onerror = () => resolve("1:1"); // Fallback
    img.src = dataUrl;
  });
};

export const generateContentWithGemini = async (
  prompt: string,
  sourceImage?: string | null
): Promise<GenerationResult> => {
  // CRITICAL: Initialize new instance to ensure we pick up the latest API key from process.env
  // after the user has selected it via window.aistudio
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const parts: any[] = [];
  let aspectRatio = "1:1";

  // Add source image if provided (for editing/variation)
  if (sourceImage) {
    parts.push({
      inlineData: {
        data: cleanBase64(sourceImage),
        mimeType: getMimeType(sourceImage),
      },
    });
    // Calculate best matching aspect ratio from the source image
    aspectRatio = await getBestAspectRatio(sourceImage);
  }

  // Add text prompt
  parts.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts },
      config: {
        // We request high quality images as per requirements for this model
        imageConfig: {
          imageSize: "1K", 
          aspectRatio: aspectRatio
        }
      },
    });

    const result: GenerationResult = {};
    
    // Iterate through parts to find image and text
    const responseParts = response.candidates?.[0]?.content?.parts;
    
    if (responseParts) {
      for (const part of responseParts) {
        if (part.inlineData && part.inlineData.data) {
          result.generatedImage = `data:image/png;base64,${part.inlineData.data}`;
        } else if (part.text) {
            // Sometimes the model explains the edit or generates text alongside
            if (result.textResponse) {
                result.textResponse += '\n' + part.text;
            } else {
                result.textResponse = part.text;
            }
        }
      }
    }

    if (!result.generatedImage && !result.textResponse) {
        // Fallback if structure is unexpected, though unlikely with correct types
        result.textResponse = response.text || "No content generated.";
    }

    return result;

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate content");
  }
};

export const checkApiKey = async (): Promise<boolean> => {
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    return await window.aistudio.hasSelectedApiKey();
  }
  return false; // Fallback if not in the correct environment, though app assumes it is.
};

export const requestApiKey = async (): Promise<void> => {
   if (window.aistudio && window.aistudio.openSelectKey) {
    await window.aistudio.openSelectKey();
   }
};