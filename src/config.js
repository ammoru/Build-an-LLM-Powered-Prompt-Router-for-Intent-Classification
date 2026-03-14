import dotenv from 'dotenv';

dotenv.config();

const requiredEnv = ['GROQ_API_KEY'];

requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    // Defer hard failure to runtime when LLM is invoked, but surface clear guidance.
    console.warn(`Warning: missing required environment variable ${key}. Set it in .env or the environment before running.`);
  }
});

export const config = {
  groqApiKey: process.env.GROQ_API_KEY || '',
  classifierModel: process.env.CLASSIFIER_MODEL || 'llama-3.1-8b-instant',
  generatorModel: process.env.GENERATOR_MODEL || 'llama-3.3-70b-versatile',
  classifierFallbackModel: process.env.CLASSIFIER_FALLBACK_MODEL || 'llama-3.3-70b-versatile',
  generatorFallbackModel: process.env.GENERATOR_FALLBACK_MODEL || 'llama-3.1-8b-instant',
  confidenceThreshold: Number.parseFloat(process.env.CONFIDENCE_THRESHOLD || '0.7'),
  routeLogPath: process.env.ROUTE_LOG_PATH || 'route_log.jsonl',
  requestTimeoutMs: 30000,
};
