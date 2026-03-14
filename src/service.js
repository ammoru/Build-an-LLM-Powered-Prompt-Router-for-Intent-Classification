import { classifyIntent } from './classifier.js';
import { routeAndRespond } from './router.js';
import { logRoute } from './logger.js';

export async function handleMessage(message, requestId = null) {
  const classification = await classifyIntent(message);
  const finalResponse = await routeAndRespond(message, classification);

  await logRoute({
    intent: classification.intent,
    confidence: classification.confidence,
    userMessage: message,
    finalResponse,
    requestId,
  });

  return { ...classification, finalResponse };
}
