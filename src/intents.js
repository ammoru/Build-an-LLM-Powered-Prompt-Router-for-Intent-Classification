export const INTENTS = {
  CODE: 'code',
  DATA: 'data',
  WRITING: 'writing',
  CAREER: 'career',
  UNCLEAR: 'unclear',
};

export const SUPPORTED_INTENTS = Object.values(INTENTS);

export function isSupportedIntent(label) {
  return SUPPORTED_INTENTS.includes(label);
}
