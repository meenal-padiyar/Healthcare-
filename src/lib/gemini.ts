import { GoogleGenAI } from "@google/genai";
import { PredictionResult, UserProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function predictDisease(
  symptoms: string,
  profile: UserProfile | null
): Promise<PredictionResult> {
  const prompt = `
    As an AI medical assistant, analyze the following symptoms and provide a structured prediction.
    
    Symptoms: ${symptoms}
    ${profile ? `Patient Context: Age ${profile.age}, Weight ${profile.weight}kg, Existing conditions: ${profile.currentDiseases.join(', ')}` : 'Patient Context: Anonymous user'}

    Provide the response in JSON format with the following structure:
    {
      "possibleDiseases": [
        {
          "name": "Disease Name",
          "probability": 0.85,
          "description": "Brief description of the disease",
          "otcMedicines": [
            {
              "name": "Medicine Name",
              "dosage": "Specific dosage for age ${profile?.age || 'unknown'} and weight ${profile?.weight || 'unknown'}kg",
              "precaution": "Important safety warning"
            }
          ]
        }
      ],
      "preventiveRecommendations": ["Recommendation 1", "Recommendation 2"]
    }

    Rules:
    1. Only suggest OVER-THE-COUNTER (OTC) medicines.
    2. Dosages must be specific to the patient's age and weight if provided.
    3. Include a strong disclaimer that this is not a professional diagnosis.
    4. Focus on common and life-threatening diseases as requested.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-exp",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result as PredictionResult;
  } catch (error) {
    console.error("Gemini Prediction Error:", error);
    throw new Error("Failed to get prediction. Please check your internet connection or try again later.");
  }
}
