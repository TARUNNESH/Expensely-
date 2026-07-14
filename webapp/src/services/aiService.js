import { GoogleGenAI } from '@google/genai';

// Initialize the Google Gen AI SDK
// Note: In a production app, this should be done on the server-side to protect the API key.
// Here we use Vite's import.meta.env for local development.
let ai = null;
try {
  if (import.meta.env.VITE_GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  }
} catch (error) {
  console.error("Error initializing Google Gen AI SDK:", error);
}

const SYSTEM_INSTRUCTION = `You are an AI expense tracking assistant for an app called Expensely. 
Your goal is to help users manage their finances. You can help them categorize expenses, understand their spending, and answer questions about budgets.
Keep your answers concise, helpful, and friendly. Do not use markdown if possible, keep it plain text.`;

export const chatWithAI = async (message, history = []) => {
  if (!ai) {
    return "Error: Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.";
  }

  try {
    // Format history for the Gemini API
    let formattedHistory = history.map(msg => ({
      role: msg.role === 'ai' ? 'model' : 'user',
      parts: [{ text: msg.text }]
    }));

    // Gemini API requires the conversation to start with a 'user' role.
    // If the first message is from the 'model' (like our UI greeting), we remove it.
    while (formattedHistory.length > 0 && formattedHistory[0].role === 'model') {
      formattedHistory.shift();
    }

    // We can use generateContent with the history as contents array
    const contents = [
      ...formattedHistory,
      { role: 'user', parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error communicating with Gemini:", error);
    return `Sorry, I encountered an error: ${error.message || String(error)}`;
  }
};

export const analyzeReceiptText = async (ocrText) => {
  if (!ai) {
    throw new Error("Gemini API key is missing.");
  }

  const prompt = `You are an expert expense parser. Given the following OCR text extracted from a receipt, extract the following information and return it strictly as a JSON object:
- merchant (string): The name of the store or merchant.
- date (string): The date of the receipt in YYYY-MM-DD format if possible.
- category (string): Intelligently categorize the expense based on the merchant name and the items purchased. Choose from common categories like 'Groceries', 'Dining', 'Electronics', 'Hardware', 'Travel', 'Utilities', 'Entertainment', 'Health', 'Clothing', 'Shopping', or 'Other'. Do not default to 'Shopping' unless it's genuinely general retail shopping. If it contains electronic components or sensors, use 'Electronics' or 'Hardware'. If it contains food items, use 'Groceries' or 'Dining'.
- total (number): The final total amount as a number.

If you cannot find a piece of information, make your best guess or return null. Do not include any markdown formatting or explanation, just the raw JSON object.

OCR Text:
${ocrText}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    let resultText = response.text;
    // Clean up possible markdown code blocks if the model returns them despite instructions
    resultText = resultText.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    return JSON.parse(resultText);
  } catch (error) {
    console.error("Error analyzing receipt with Gemini:", error);
    throw error;
  }
};
