import { config } from './config.js';
import { generateCompletion } from './llmClient.js';
import { INTENTS, isSupportedIntent } from './intents.js';
import { classifierPrompt } from './prompts.js';

function safeParseClassifierResponse(text) {
  const parseCandidate = (candidate) => {
    const parsed = JSON.parse(candidate);
    const intent = typeof parsed.intent === 'string' ? parsed.intent.trim() : '';
    const confidenceRaw = Number.parseFloat(parsed.confidence);
    const confidence = Number.isFinite(confidenceRaw) ? Math.max(0, Math.min(1, confidenceRaw)) : NaN;

    if (!isSupportedIntent(intent) || Number.isNaN(confidence)) {
      throw new Error('Invalid intent label or confidence');
    }

    return { intent, confidence };
  };

  try {
    return parseCandidate(text);
  } catch (err) {
    const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    const braceMatch = text.match(/\{[\s\S]*\}/);

    if (fencedMatch?.[1]) {
      try {
        return parseCandidate(fencedMatch[1].trim());
      } catch (_) {
        // Continue to broader extraction attempts.
      }
    }

    if (braceMatch?.[0]) {
      try {
        return parseCandidate(braceMatch[0].trim());
      } catch (_) {
        // Fall through to safe default.
      }
    }

    return { intent: INTENTS.UNCLEAR, confidence: 0.0 };
  }
}

export async function classifyIntent(message) {
  const completion = await generateCompletion({
    model: config.classifierModel,
    fallbackModel: config.classifierFallbackModel,
    systemPrompt: classifierPrompt,
    userMessage: message,
    temperature: 0,
  });

  const result = safeParseClassifierResponse(completion);

  // Confidence threshold gating: treat low confidence as unclear but keep numeric score for logging.
  if (result.intent !== INTENTS.UNCLEAR && result.confidence < config.confidenceThreshold) {
    return { intent: INTENTS.UNCLEAR, confidence: result.confidence };
  }

  return result;
}
