import { Type } from "@google/genai";
import { ai } from "../gemini.js";
/**
 * Extracts geographical entities (District, State, Country) from a raw search query.
 * @param {string} userQuery - The search query input by the user.
 * @returns {Promise<Object>} Structured location data.
 */
export async function extractLocationFromQuery(userQuery) {
  try {
    const response = await ai.models.generateContent({
      model: process.env.MY_MODEL,
      contents: `Extract the specific location and language entities from this user search query: "${userQuery}". 
                 If a specific place/monument/town is mentioned (like 'Kedarnath'), resolve it to its corresponding District and State in India.`,
      config: {
        // Enforce a strict JSON output matching our schema
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            resolvedPlace: {
              type: Type.STRING,
              description: 'The specific town, landmark, or city extracted (e.g., Kedarnath, Manali).'
            },
            district: {
              type: Type.STRING,
              description: 'The district or county this place belongs to. Null if cannot be determined.'
            },
            state: {
              type: Type.STRING,
              description: 'The Indian State or Union Territory. Null if cannot be determined.'
            },
            country: {
              type: Type.STRING,
              description: 'The country name.'
            },
            language: {
              type: Type.STRING,
              description: 'The language mentioned or inferred from the query.'
            },
            isLocationFound: {
              type: Type.BOOLEAN,
              description: 'Set to true if any geographic location info was found in the query.'
            }
          },
          required: ['resolvedPlace', 'district', 'state', 'country', 'language', 'isLocationFound'],
        },
      },
    });

    // The response text is guaranteed to be a valid JSON string matching the schema
    const locationData = JSON.parse(response.text);
    return locationData;

  } catch (error) {
    console.error('Error extracting location:', error);
    return {
      resolvedPlace: null,
      district: null,
      state: null,
      country: null,
      language: null,
      isLocationFound: false,
      error: error.message
    };
  }
}

// ==========================================
// EXAMPLES OF HOW TO USE THE FUNCTION
// ==========================================

async function runExamples() {
  console.log("--- Test 1: Implicit Location ---");
  const result1 = await extractLocationFromQuery("When is the Kedarnath opening time this year?");
  console.log(JSON.stringify(result1, null, 2));

  console.log("\n--- Test 2: Explicit City and State ---");
  const result2 = await extractLocationFromQuery("Heavy rainfall alerts for Shimla Himachal");
  console.log(JSON.stringify(result2, null, 2));

  console.log("\n--- Test 3: No Location Present ---");
  const result3 = await extractLocationFromQuery("What are the latest stock market trends?");
  console.log(JSON.stringify(result3, null, 2));
}

// runExamples();