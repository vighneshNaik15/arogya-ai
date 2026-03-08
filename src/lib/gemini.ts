import { GoogleGenAI } from "@google/genai";
import { Symptoms, AIResponse } from "../types";

export const analyzeSymptoms = async (symptoms: Symptoms): Promise<AIResponse> => {
  const apiKey = "AIzaSyAKCYxx6v1GjhTWVfE4l56kzbUo1uJR54c";
  
  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `You are a helpful Indian doctor in Mumbai. Patient symptoms: ${JSON.stringify(symptoms)}. Consider monsoon season (higher dengue, malaria, typhoid). Output ONLY clean JSON:
  {
    "hypotheses": [{"condition": "Viral Fever", "prob": 78, "reason": "..."}],
    "tests": ["CBC", "Dengue NS1"],
    "actions": ["Paracetamol", "Drink fluids"],
    "disclaimer": "AI only - Not real medical advice. Consult doctor immediately."
  }`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as AIResponse;
};
