
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AgeGroup, ContentModality, Language } from "./types";

const getAiInstance = () => {
  // Use API_KEY if available (from selection dialog), otherwise fallback to GEMINI_API_KEY
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  return new GoogleGenAI({ apiKey });
};

// Added AiTask type for assist function
export type AiTask = 'explain' | 'explain10' | 'summarize' | 'examples';

export const generateAdaptiveContent = async (
  topic: string, 
  ageGroup: AgeGroup, 
  modality: ContentModality,
  language: Language
) => {
  const ai = getAiInstance();
  const langInstruct = language === Language.HINDI ? "Respond ONLY in Hindi (हिन्दी)." : "Respond ONLY in English.";

  const agePrompts = {
    [AgeGroup.CHILD]: "Explain for a 6-year old using very simple words, fun emojis, and analogies about toys or animals.",
    [AgeGroup.TEEN]: "Explain for a teenager using relatable examples, slightly more detail, and references to daily life or technology.",
    [AgeGroup.ADULT]: "Explain for an adult using clear, direct, and professional language. Focus on practical applications."
  };

  const modalityPrompts = {
    [ContentModality.TEXT]: "Provide a clear summary with bullet points for key facts.",
    [ContentModality.STEPS]: "Break this down into a numbered list of very easy-to-follow steps.",
    [ContentModality.AUDIO]: "Write a script for a friendly narrator that is calm and easy to follow.",
    [ContentModality.EXAMPLES]: "Provide 3 concrete real-life examples of how this concept works in the world.",
    [ContentModality.VIDEO]: "Write a visual script description for an educational video."
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `${langInstruct}\nTopic: ${topic}\nTarget Audience: ${agePrompts[ageGroup]}\nFormat: ${modalityPrompts[modality]}`,
      config: {
        systemInstruction: "You are an expert neurodiversity educator. Your goal is to make learning safe, comfortable, and accessible. Never use complex jargon unless you define it simply. Keep formatting clean.",
        temperature: 0.5,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Content Error:", error);
    return language === Language.HINDI 
      ? "मुझे थोड़ी परेशानी हो रही है। कृपया फिर से प्रयास करें।" 
      : "I'm having a little trouble gathering my thoughts. Let's try picking the topic again!";
  }
};

export const generateAudioContent = async (text: string, language: Language) => {
  const ai = getAiInstance();
  try {
    const prompt = language === Language.HINDI 
      ? `Say cheerfully in Hindi: ${text}`
      : `Say cheerfully: ${text}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio;
  } catch (error: any) {
    console.error("Audio Generation Error:", error);
    const errorString = JSON.stringify(error).toUpperCase();
    if (errorString.includes('PERMISSION_DENIED') || errorString.includes('403') || errorString.includes('NOT_FOUND') || errorString.includes('404')) {
      throw new Error("API_KEY_ERROR");
    }
    return null;
  }
};

export const generateImageContent = async (prompt: string) => {
  const ai = getAiInstance();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A vibrant, friendly, educational illustration of: ${prompt}. High quality, clean style, neurodiversity friendly.` }],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error: any) {
    console.error("Image Generation Error:", error);
    const errorString = JSON.stringify(error).toUpperCase();
    if (errorString.includes('PERMISSION_DENIED') || errorString.includes('403') || errorString.includes('NOT_FOUND') || errorString.includes('404')) {
      throw new Error("API_KEY_ERROR");
    }
    return null;
  }
};

export const generateVideoContent = async (prompt: string) => {
  const ai = getAiInstance();
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-lite-generate-preview',
      prompt: `A friendly, educational animation about: ${prompt}. Clean, simple, and engaging for learners.`,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) return null;

    const response = await fetch(downloadLink, {
      method: 'GET',
      headers: {
        'x-goog-api-key': apiKey || '',
      },
    });

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error: any) {
    console.error("Video Generation Error:", error);
    
    const errorString = JSON.stringify(error).toUpperCase();
    const isPermissionDenied = errorString.includes('PERMISSION_DENIED') || 
                               errorString.includes('403') ||
                               (error.message && (error.message.includes('PERMISSION_DENIED') || error.message.includes('403')));
    const isNotFound = errorString.includes('NOT_FOUND') || 
                       errorString.includes('404') ||
                       (error.message && (error.message.includes('NOT_FOUND') || error.message.includes('404')));

    if (isPermissionDenied || isNotFound) {
      throw new Error("API_KEY_ERROR");
    }
    return null;
  }
};

export const generateAdaptiveQuiz = async (topic: string, ageGroup: AgeGroup, language: Language) => {
  const ai = getAiInstance();
  const langInstruct = language === Language.HINDI ? "The quiz must be in Hindi (हिन्दी)." : "The quiz must be in English.";
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `${langInstruct}\nCreate 3 simple multiple choice questions about ${topic} for a ${ageGroup} audience.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswerIndex: { type: Type.INTEGER },
              hint: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswerIndex", "hint"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    return [];
  }
};

export const getAIAssistance = async (input: string) => {
  const ai = getAiInstance();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: input,
      config: {
        systemInstruction: "You are NeuroGuide, a friendly and helpful AI assistant for neurodiverse learners. Keep your answers concise, encouraging, and clear.",
      }
    });
    return response.text;
  } catch (error) {
    return "I'm sorry, I'm having trouble responding right now.";
  }
};

// Added missing askAiForHelp for AiPanel component
export const askAiForHelp = async (task: AiTask, topic: string, content: string) => {
  const ai = getAiInstance();
  const prompts = {
    explain: "Explain this topic clearly and simply for someone who might find it confusing:",
    explain10: "Explain this as if I am 10 years old, using fun analogies:",
    summarize: "Summarize this content in exactly 3 short bullet points:",
    examples: "Give me 3 practical, real-life examples of this concept in action:"
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Task: ${prompts[task]}\nTopic: ${topic}\nContent Context: ${content}`,
      config: {
        systemInstruction: "You are NeuroGuide, an AI assistant focused on neurodiversity-friendly explanations. Be patient, encouraging, and use clear formatting.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Ask AI Help Error:", error);
    return "I couldn't process that request right now. Let's try a different question!";
  }
};

// Added missing solveDoubt for AiPanel component
export const solveDoubt = async (doubt: string, topic: string) => {
  const ai = getAiInstance();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `I have a doubt about ${topic}: ${doubt}`,
      config: {
        systemInstruction: "You are NeuroGuide. A student has a specific question. Answer it clearly, address any potential confusion, and remain encouraging.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Solve Doubt Error:", error);
    return "I'm not entirely sure about that specific point, but I'm here to keep learning with you! Could you rephrase your question?";
  }
};
