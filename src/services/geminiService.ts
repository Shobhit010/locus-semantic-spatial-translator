import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface SemanticProfile {
  complexity: number; // 0-1: structural branching
  sentiment: number; // -1 to 1: curvature (-1 is sharp, 1 is round)
  certainty: number; // 0-1: symmetry and stability
  rhythm: number; // 0-1: repetition and patterns
  density: number; // 0-1: spatial scale and mass
  ambiguity: number; // 0-1: spatial diffusion or blur
  flow: number; // 0-1: directionality
  keywords: string[];
}

export async function analyzeText(text: string): Promise<SemanticProfile> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following text and extract its semantic and structural profile for spatial translation. 
    Return a JSON object with the following properties:
    - complexity (0 to 1): How intricate or layered is the sentence structure?
    - sentiment (-1 to 1): -1 for aggressive/sharp/cold, 1 for warm/soft/rounded.
    - certainty (0 to 1): How definitive is the tone? 1 is absolute, 0 is questioning/hesitant.
    - rhythm (0 to 1): Is there a clear cadence or repetition?
    - density (0 to 1): How much information is packed into the words?
    - ambiguity (0 to 1): How much is left to interpretation?
    - flow (0 to 1): Does the narrative move forward linearly or circle back?
    - keywords: 3-5 core concepts.

    Text: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          complexity: { type: Type.NUMBER },
          sentiment: { type: Type.NUMBER },
          certainty: { type: Type.NUMBER },
          rhythm: { type: Type.NUMBER },
          density: { type: Type.NUMBER },
          ambiguity: { type: Type.NUMBER },
          flow: { type: Type.NUMBER },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["complexity", "sentiment", "certainty", "rhythm", "density", "ambiguity", "flow", "keywords"],
      },
    },
  });

  try {
    return JSON.parse(response.text || "{}") as SemanticProfile;
  } catch (e) {
    console.error("Failed to parse semantic profile", e);
    return {
      complexity: 0.5,
      sentiment: 0,
      certainty: 0.5,
      rhythm: 0.5,
      density: 0.5,
      ambiguity: 0.5,
      flow: 0.5,
      keywords: [],
    };
  }
}
