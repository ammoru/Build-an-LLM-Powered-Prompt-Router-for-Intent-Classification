import { config } from './config.js';
import { INTENTS } from './intents.js';
import { personaPrompts, clarificationPrompt } from './prompts.js';
import { generateCompletion } from './llmClient.js';

export async function routeAndRespond(message, intentResult) {
  const intent = intentResult.intent;

  if (intent === INTENTS.UNCLEAR) {
    // Always ask a clarifying question instead of guessing.
    return clarificationPrompt;
  }

  const personaPrompt = personaPrompts[intent];
  if (!personaPrompt) {
    // Unknown intent safety net.
    return clarificationPrompt;
  }

  const completion = await generateCompletion({
    model: config.generatorModel,
    fallbackModel: config.generatorFallbackModel,
    systemPrompt: personaPrompt,
    userMessage: message,
    temperature: 0.4,
  });

  return completion;
}
