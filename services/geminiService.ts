
import { GoogleGenAI, Type, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Converts a File object to a GoogleGenAI.Part object.
 * @param file The file to convert.
 * @returns A promise that resolves to the Part object.
 */
const fileToGenerativePart = (file: File): Promise<{inlineData: {data: string, mimeType: string}}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = (reader.result as string).split(',')[1];
      if (base64Data) {
        resolve({
          inlineData: {
            data: base64Data,
            mimeType: file.type,
          },
        });
      } else {
        reject(new Error("Failed to read file as base64."));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

/**
 * Generates 4 creative variations of a given prompt using Gemini.
 * @param basePrompt The user's initial prompt.
 * @returns A promise that resolves to an array of 4 prompt strings.
 */
export const generatePromptVariations = async (basePrompt: string): Promise<string[]> => {
  const model = "gemini-2.5-flash";
  
  const systemInstruction = `Based on the following detailed scene description, generate exactly 4 creative variations. 
  Each variation should maintain the core theme, characters, and magical atmosphere but can alter details like color palettes, character poses, background elements, or lighting.
  Ensure the generated subject is integrated naturally into the scene.
  The output MUST be a valid JSON array of 4 strings, where each string is a detailed prompt.`;
  
  const response = await ai.models.generateContent({
    model: model,
    contents: `Here is the base prompt: "${basePrompt}"`,
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          description: 'A single detailed prompt variation.'
        },
      },
      temperature: 0.8,
    },
  });

  try {
    const jsonText = response.text.trim();
    const variations = JSON.parse(jsonText);
    if (Array.isArray(variations) && variations.length > 0 && variations.every(v => typeof v === 'string')) {
      // Also add the original prompt as one of the options
      return [basePrompt, ...variations.slice(0,3)];
    }
    throw new Error('Invalid JSON format for prompt variations.');
  } catch (error) {
    console.error("Failed to parse prompt variations:", response.text);
    throw new Error("Could not get valid prompt variations from the AI. Please try refining your prompt.");
  }
};


/**
 * Generates an image based on a prompt and an input image file.
 * @param prompt The text prompt describing the scene.
 * @param imageFile The image file of the subject to place in the scene.
 * @returns A promise that resolves to a data URL (base64) of the generated image.
 */
export const generateImageFromPrompt = async (prompt: string, imageFile: File): Promise<string> => {
  const model = 'gemini-2.5-flash-image';
  
  const imagePart = await fileToGenerativePart(imageFile);

  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        imagePart,
        { text: prompt },
      ],
    },
    config: {
        responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      const base64ImageBytes: string = part.inlineData.data;
      const mimeType = part.inlineData.mimeType;
      return `data:${mimeType};base64,${base64ImageBytes}`;
    }
  }

  throw new Error('No image was generated. The response may have been blocked.');
};
