import { GoogleGenAI, Type } from "@google/genai";
import { ButterflyConfig } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateButterflyTheme = async (prompt: string): Promise<ButterflyConfig[]> => {
  try {
    const userPrompt = `Generate 5 unique magical butterfly configurations based on this mood/theme: "${prompt}".
    Ensure colors are vibrant hex codes. Wing patterns should be varied.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              primaryColor: { type: Type.STRING, description: "Hex color code" },
              secondaryColor: { type: Type.STRING, description: "Hex color code" },
              wingPattern: { 
                type: Type.STRING, 
                enum: ['monarch', 'swallowtail', 'morpho', 'simple'] 
              },
              size: { type: Type.NUMBER, description: "Scale between 0.8 and 1.5" },
              flapSpeed: { type: Type.NUMBER, description: "Speed multiplier between 0.5 and 2.0" }
            },
            required: ["id", "name", "primaryColor", "secondaryColor", "wingPattern", "size", "flapSpeed"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    return data as ButterflyConfig[];
  } catch (error) {
    console.error("Gemini generation failed:", error);
    // Fallback data
    return [
      { id: '1', name: 'Fallback Blue', primaryColor: '#00ccff', secondaryColor: '#000033', wingPattern: 'morpho', size: 1.2, flapSpeed: 1 },
      { id: '2', name: 'Fallback Gold', primaryColor: '#ffcc00', secondaryColor: '#331100', wingPattern: 'monarch', size: 1.0, flapSpeed: 1.2 },
      { id: '3', name: 'Fallback Pink', primaryColor: '#ff0099', secondaryColor: '#330011', wingPattern: 'swallowtail', size: 0.9, flapSpeed: 1.5 },
      { id: '4', name: 'Fallback Green', primaryColor: '#00ff66', secondaryColor: '#003311', wingPattern: 'simple', size: 1.1, flapSpeed: 0.8 },
      { id: '5', name: 'Fallback Violet', primaryColor: '#9900ff', secondaryColor: '#110033', wingPattern: 'morpho', size: 1.3, flapSpeed: 1.1 },
    ];
  }
};