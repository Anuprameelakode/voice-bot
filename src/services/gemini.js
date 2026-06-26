const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_BASE_URL =
  'https://generativelanguage.googleapis.com/v1beta/models';

// Current models (older ones like gemini-1.5-flash are shut down)
const MODELS = [
  'gemini-2.5-flash',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
];

function buildPrompt(question, userAnswer) {
  return `You are a friendly AI interview coach conducting a mock job interview.

Interview question: "${question}"

Candidate's spoken answer: "${userAnswer}"

Give a helpful, encouraging response (2-4 sentences):
1. Briefly acknowledge their answer
2. Suggest one specific improvement or tip
3. Keep a warm, professional tone

Do not repeat the question. Respond as if speaking directly to the candidate.`;
}

function parseGeminiError(status, body) {
  const message = body?.error?.message || `Gemini API error (${status})`;

  if (status === 429 || message.toLowerCase().includes('quota')) {
    return (
      'Gemini API quota exceeded. Fix: (1) Wait 1 minute and try again. ' +
      '(2) Create a new API key at aistudio.google.com/apikey. ' +
      '(3) In Google AI Studio → Settings → enable Billing (free tier still works). ' +
      '(4) Check usage at ai.dev/rate-limit'
    );
  }

  if (status === 404 || message.toLowerCase().includes('not found')) {
    return `Model not available: ${message}`;
  }

  if (status === 400 && message.toLowerCase().includes('api key')) {
    return 'Invalid Gemini API key. Check VITE_GEMINI_API_KEY in your .env file.';
  }

  return message;
}

async function callGemini(model, prompt) {
  const response = await fetch(
    `${GEMINI_BASE_URL}/${model}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw {
      status: response.status,
      message: parseGeminiError(response.status, error),
    };
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw { status: 500, message: 'No response received from Gemini.' };
  }

  return text.trim();
}

/**
 * Sends the interview question and user's spoken answer to Gemini,
 * returns an AI-generated interview response.
 */
export async function getGeminiResponse(question, userAnswer) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
    throw new Error(
      'Gemini API key is missing. Add VITE_GEMINI_API_KEY to your .env file.'
    );
  }

  const prompt = buildPrompt(question, userAnswer);
  let lastError = null;

  for (const model of MODELS) {
    try {
      return await callGemini(model, prompt);
    } catch (err) {
      lastError = err;
      // Try next model on quota or model-not-found errors
      if (err.status !== 429 && err.status !== 404) break;
    }
  }

  throw new Error(lastError?.message || 'Failed to get response from Gemini.');
}
