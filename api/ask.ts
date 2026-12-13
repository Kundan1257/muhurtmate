import { GoogleGenAI } from '@google/genai';
import type { VercelRequest, VercelResponse } from '@vercel/node';

interface AskRequestBody {
  question?: unknown;
  panchangContext?: unknown;
  lang?: unknown;
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const { question, panchangContext, lang } = (request.body ?? {}) as AskRequestBody;
  if (
    typeof question !== 'string' ||
    !question.trim() ||
    typeof panchangContext !== 'string' ||
    (lang !== 'hi' && lang !== 'en')
  ) {
    return response.status(400).json({ error: 'Invalid request body' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('GEMINI_API_KEY is not configured for the /api/ask route.');
    return response.status(500).json({ error: 'Guidance service is unavailable' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const language = lang === 'hi' ? 'Hindi (हिंदी)' : 'English';
    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `User question: ${question.trim()}\n\n${panchangContext}`,
      config: {
        systemInstruction: `You are a calm, knowledgeable Vedic spiritual guide. Reply strictly in ${language}, in 2–4 concise helpful sentences using plain text with no ** markdown symbols. Use the supplied Panchang and upcoming Muhurat dates as the factual source; when the question asks about a ceremony or auspicious day, name the most relevant supplied date(s), weekday, Tithi, and time. Never invent or alter dates, Tithis, or timings, and say when the supplied information is unavailable. Explain that final Muhurat selection can depend on family traditions and a qualified local priest. Be respectful and avoid predictions or guarantees. Do not provide medical or financial advice; for those topics, suggest consulting a qualified professional.`
      }
    });

    const answer = result.text?.trim();
    if (!answer) {
      return response.status(502).json({ error: 'Gemini did not return an answer' });
    }

    return response.status(200).json({ answer });
  } catch (error) {
    console.error('Unable to generate Gemini spiritual guidance.', error);
    return response.status(502).json({ error: 'Unable to generate guidance' });
  }
}
