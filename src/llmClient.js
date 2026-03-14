import Groq from 'groq-sdk';
import { config } from './config.js';

function withTimeout(promise, timeoutMs) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`LLM request timed out after ${timeoutMs}ms`)), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) {
      clearTimeout(timer);
    }
  });
}

function isModelNotFoundError(error) {
  const msg = String(error?.message || '').toLowerCase();
  return msg.includes('not found') || msg.includes('does not exist') || msg.includes('unknown model');
}

export async function generateCompletion({ model, fallbackModel = null, systemPrompt, userMessage, temperature = 0.2 }) {
  if (!config.groqApiKey) {
    throw new Error('Missing GROQ_API_KEY. Set it in your environment or .env file.');
  }

  const groq = new Groq({ apiKey: config.groqApiKey });

  const run = async (selectedModel) => {
    return withTimeout(
      groq.chat.completions.create({
        model: selectedModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        temperature,
      }),
      config.requestTimeoutMs
    );
  };

  let result;
  try {
    result = await run(model);
  } catch (error) {
    if (fallbackModel && fallbackModel !== model && isModelNotFoundError(error)) {
      result = await run(fallbackModel);
    } else {
      throw error;
    }
  }

  const text = result?.choices?.[0]?.message?.content;
  if (!text || typeof text !== 'string') {
    throw new Error('Empty response text from LLM');
  }
  return text.trim();
}
