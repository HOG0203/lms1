import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GOOGLE_GENAI_API_KEY,
    })
  ],
  // 사용자 요청에 따라 모델명을 고정합니다.
  model: 'googleai/gemini-2.5-flash',
});
