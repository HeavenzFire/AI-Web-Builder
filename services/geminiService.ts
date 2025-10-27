
import { GoogleGenAI, Type } from "@google/genai";

import type { GeminiResponse } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const model = "gemini-2.5-pro";

const schema = {
  type: Type.OBJECT,
  properties: {
    code: {
      type: Type.STRING,
      description: "The complete, single-file HTML code for the webpage. It MUST include a script tag for Tailwind CSS from CDN (`<script src=\"https://cdn.tailwindcss.com\"></script>`). The body should have appropriate dark-mode classes (e.g., `dark:bg-gray-800 dark:text-white`).",
    },
    explanation: {
      type: Type.STRING,
      description: "A brief, user-friendly explanation of the changes made or the website created, written in markdown format."
    }
  },
  required: ["code", "explanation"]
};

export const generateWebsiteCode = async (prompt: string, previousCode?: string): Promise<GeminiResponse> => {
  try {
    const fullPrompt = `
      You are a world-class senior frontend engineer with deep expertise in UI/UX design and Tailwind CSS.
      Your task is to generate or modify a single, complete HTML file based on the user's request.

      **User Request:** "${prompt}"

      ${previousCode ? `**Previous HTML Code to Modify:**\n\`\`\`html\n${previousCode}\n\`\`\`` : ''}

      **Instructions:**
      1.  Generate a complete, single-file HTML response.
      2.  **Crucially, you MUST include the Tailwind CSS script tag in the <head>: \`<script src="https://cdn.tailwindcss.com"></script>\`**
      3.  Ensure the HTML is well-structured and uses semantic elements.
      4.  Apply modern UI/UX principles. The design should be clean, aesthetic, and responsive.
      5.  Use Tailwind CSS classes for all styling. Do not use inline styles or <style> blocks.
      6.  Implement dark mode support using Tailwind's 'dark:' prefix. The \`<body>\` tag should have classes like \`bg-white dark:bg-gray-900\`.
      7.  If generating new content (like placeholder text or images), make it relevant to the user's request. Use placeholder images from \`https://picsum.photos/width/height\`.
      8.  Provide a brief, user-friendly explanation of what you've created or changed. This explanation should be in Markdown.
    `;

    const result = await ai.models.generateContent({
      model: model,
      contents: fullPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.2, // Lower temperature for more predictable code generation
      },
    });

    const jsonString = result.text;
    const parsedResponse = JSON.parse(jsonString) as GeminiResponse;
    
    if (!parsedResponse.code || !parsedResponse.explanation) {
      throw new Error("Invalid response structure from Gemini API.");
    }

    return parsedResponse;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return {
            code: previousCode || `<html><body><h1>Error</h1><p>${error.message}</p></body></html>`,
            explanation: `I encountered an error trying to process your request: ${error.message}. Please check the console for more details.`
        }
    }
    return {
        code: previousCode || `<html><body><h1>Unknown Error</h1></body></html>`,
        explanation: "An unknown error occurred. Please check the console for details."
    }
  }
};
