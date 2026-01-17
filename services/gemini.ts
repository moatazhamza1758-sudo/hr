
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const generateLegalReport = async (employeeName: string, incident: string, sanction: string) => {
  try {
    const prompt = `أنت مستشار قانوني خبير في الموارد البشرية. قم بكتابة محضر قانوني رسمي باللغة العربية لموظف يدعى "${employeeName}" ارتكب المخالفة التالية: "${incident}". العقوبة المقررة هي: "${sanction}". يجب أن يتضمن التقرير:
    1. تمهيد وتاريخ الواقعة.
    2. تفاصيل المخالفة بناءً على الوصف.
    3. السند القانوني (بشكل عام يتماشى مع قوانين العمل).
    4. القرار النهائي (العقوبة).
    5. التوصيات.
    اجعل التقرير مهنياً ورسمياً جداً.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error generating legal report:", error);
    return "تعذر توليد التقرير حالياً. يرجى المحاولة لاحقاً أو كتابة التقرير يدوياً.";
  }
};
